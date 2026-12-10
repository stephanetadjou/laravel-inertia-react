<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\PlatformLog;
use App\Models\SubscriptionPayment;
use App\Models\User;
use App\Support\BrandContext;
use Illuminate\Support\Facades\Mail;

/**
 * Abonnement : essai de 7 jours (pack de l'essai : config nentix.trial_pack), demande de paiement
 * (référence à indiquer dans le paiement Mobile Money), validation par l'équipe, rappels de fin
 * d'essai (J-3, J-1, J0) et retour à l'offre gratuite à la fin de l'essai ou de la période payée.
 * On ne bloque jamais l'accès : les données restent, seuls les modules payants se mettent en pause.
 */
class Billing
{
    public const CYCLES = ['month' => 'Mensuel', 'year' => 'Annuel'];

    public const REMINDERS = [3, 1, 0];

    /** Passage de la vitrine gratuite à l'essai : un email (vérifié par lien) est demandé. */
    public static function startTrial(Organization $organization, User $user, ?string $email, ?string $plan = null): void
    {
        if ($email && $user->email !== $email) {
            // Vérification par lien : à brancher (User n'implémente pas encore MustVerifyEmail).
            $user->forceFill(['email' => $email, 'email_verified_at' => null])->save();
        }

        $organization->forceFill([
            'status' => Organization::STATUS_TRIAL,
            'trial_ends_at' => now()->addDays(Organization::TRIAL_DAYS),
            'trial_plan' => $plan ?: config('nentix.trial_pack', 'equipe'),
            'trial_reminder' => null,
        ])->save();

        PlatformLog::record('organization.trial_started', 'Essai démarré', ['email' => $email, 'plan' => $plan], $organization);
    }

    public static function amount(string $plan, string $cycle, ?Organization $organization = null): int
    {
        if ($cycle === 'month' && $organization !== null && ($launch = self::launchPrice($organization, $plan)) !== null) {
            return $launch;
        }

        return (int) (Organization::PLANS[$plan][$cycle === 'year' ? 'annual' : 'price'] ?? 0);
    }

    /** Prix de lancement du 1er mois : jamais encore payé, offre concernée. */
    public static function launchPrice(Organization $organization, string $plan): ?int
    {
        $price = config("nentix.launch_prices.$plan");
        if ($price === null || SubscriptionPayment::where('organization_id', $organization->id)->where('status', 'paid')->exists()) {
            return null;
        }

        return (int) $price;
    }

    /** Demande de paiement : une seule en attente par entreprise (la précédente est remplacée). */
    public static function request(Organization $organization, string $plan, string $cycle, ?string $method): SubscriptionPayment
    {
        SubscriptionPayment::where('organization_id', $organization->id)->where('status', 'pending')->update(['status' => 'cancelled']);

        // Référence = code client fixe de l'entreprise + numéro de la demande (ex. BY48215-3).
        $code = $organization->client_code ?: tap(Organization::newClientCode(), fn ($c) => $organization->forceFill(['client_code' => $c])->save());
        $n = SubscriptionPayment::where('organization_id', $organization->id)->count() + 1;
        do {
            $reference = $code.'-'.$n++;
        } while (SubscriptionPayment::where('reference', $reference)->exists());

        return SubscriptionPayment::create([
            'organization_id' => $organization->id, 'plan' => $plan, 'cycle' => $cycle,
            'amount' => self::amount($plan, $cycle, $organization), 'reference' => $reference, 'method' => $method, 'status' => 'pending',
        ]);
    }

    /** Paiement reçu : l'offre s'active pour un mois ou un an (prolongé si une période est en cours). */
    public static function validate(SubscriptionPayment $payment, User $admin): void
    {
        $organization = $payment->organization;
        $start = $organization->plan === $payment->plan && $organization->plan_ends_at?->isFuture() ? $organization->plan_ends_at : now();
        $end = $payment->cycle === 'year' ? $start->copy()->addYear() : $start->copy()->addMonth();

        $payment->update(['status' => 'paid', 'paid_at' => now(), 'period_ends_at' => $end, 'validated_by' => $admin->id]);
        $organization->forceFill(['plan' => $payment->plan, 'status' => Organization::STATUS_ACTIVE, 'trial_ends_at' => null, 'plan_ends_at' => $end])->save();

        PlatformLog::record('organization.payment_validated', 'Paiement '.$payment->reference.' validé', ['plan' => $payment->plan, 'cycle' => $payment->cycle, 'amount' => $payment->amount], $organization);
    }

    /** Tâche quotidienne : rappels de fin d'essai et retour à l'offre gratuite. @return array{reminded: int, ended: int} */
    public static function daily(): array
    {
        $reminded = $ended = 0;

        Organization::where('status', Organization::STATUS_TRIAL)->whereNotNull('trial_ends_at')->each(function (Organization $o) use (&$reminded, &$ended) {
            if ($o->trial_ends_at->isPast()) {
                self::downgrade($o, 'Fin de l’essai');
                $ended++;

                return;
            }
            $left = (int) ceil(now()->diffInHours($o->trial_ends_at) / 24);
            $due = collect(self::REMINDERS)->first(fn ($d) => $left <= $d + 0 && ($o->trial_reminder === null || $o->trial_reminder > $d));
            if ($due !== null) {
                self::remind($o, $left);
                $o->forceFill(['trial_reminder' => $due])->save();
                $reminded++;
            }
        });

        Organization::where('status', Organization::STATUS_ACTIVE)->whereNotIn('plan', ['gratuit', 'entreprise'])
            ->whereNotNull('plan_ends_at')->where('plan_ends_at', '<', now())
            ->each(function (Organization $o) use (&$ended) {
                self::downgrade($o, 'Fin de la période payée');
                $ended++;
            });

        return compact('reminded', 'ended');
    }

    private static function downgrade(Organization $organization, string $why): void
    {
        $organization->forceFill(['plan' => 'gratuit', 'status' => Organization::STATUS_ACTIVE, 'trial_ends_at' => null, 'plan_ends_at' => null])->save();
        PlatformLog::record('organization.downgraded', $why.' : offre gratuite', [], $organization);
    }

    private static function remind(Organization $organization, int $daysLeft): void
    {
        $email = $organization->users()->whereNotNull('email')->orderBy('id')->value('email');
        if (! $email) {
            return;
        }
        $brand = BrandContext::name($organization->isBelyah() ? 'belyah' : 'clientlyx');
        $when = $daysLeft <= 0 ? 'se termine aujourd’hui' : "se termine dans {$daysLeft} jour".($daysLeft > 1 ? 's' : '');
        $lines = [
            'Bonjour,', '',
            "Votre essai {$brand} pour {$organization->name} {$when}.",
            'Ensuite, vous gardez toutes vos données et votre vitrine reste en ligne ; les rappels automatiques et l’assistant IA se mettent en pause.',
            '', 'Choisir mon offre : '.url('/settings/offre'), '',
            "L’équipe {$brand}",
        ];
        rescue(fn () => Mail::raw(implode("\n", $lines), fn ($m) => $m->to($email)->subject("Votre essai {$brand} {$when}")), null, false);
    }
}
