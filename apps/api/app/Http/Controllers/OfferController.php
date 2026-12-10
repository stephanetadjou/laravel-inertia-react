<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\PlatformLog;
use App\Models\SubscriptionPayment;
use App\Services\Billing;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Paramètres › Mon offre : offre en cours, essai, offres au mois ou à l'année (2 mois offerts),
 * demande de paiement Mobile Money avec référence, historique des paiements.
 */
class OfferController extends Controller
{
    public const PAID = ['solo', 'equipe', 'premium'];

    public function index(Request $request): Response
    {
        $organization = $request->user()->organization;
        $packs = config('nentix.packs');

        return Inertia::render('Settings/Offer', [
            'current' => [
                'plan' => $organization->plan ?: 'gratuit',
                'pack' => $organization->pack(),
                'status' => $organization->status,
                'trial_ends_at' => $organization->trial_ends_at?->toDateString(),
                'trial_days_left' => $organization->status === Organization::STATUS_TRIAL && $organization->trial_ends_at ? max(0, (int) ceil(now()->diffInHours($organization->trial_ends_at, false) / 24)) : null,
                'plan_ends_at' => $organization->plan_ends_at?->toDateString(),
                'email' => $request->user()->hasRealEmail() ? $request->user()->email : null,
                'email_optional' => filled($request->user()->phone),
                'client_code' => $organization->client_code,
            ],
            'plans' => collect($organization->isBelyah() ? self::PAID : ['gratuit', ...self::PAID])->map(fn ($key) => [
                'key' => $key,
                'label' => $organization->isBelyah() && $key === 'gratuit' ? 'Vitrine' : Organization::PLANS[$key]['label'],
                'month' => Organization::PLANS[$key]['price'],
                'year' => Organization::PLANS[$key]['annual'],
                'launch' => Billing::launchPrice($organization, $key),
                'tagline' => $packs[$key]['tagline'] ?? '',
                'users' => $packs[$key]['users'] ?? null,
                'highlights' => $packs[$key]['highlights'] ?? [],
            ])->values(),
            'trialPack' => Organization::PLANS[config('nentix.trial_pack', 'equipe')]['label'],
            'trialDays' => Organization::TRIAL_DAYS,
            'pending' => SubscriptionPayment::where('organization_id', $organization->id)->where('status', 'pending')->latest()->first(),
            'payments' => SubscriptionPayment::where('organization_id', $organization->id)->where('status', 'paid')->latest('paid_at')->limit(12)->get(),
            'methods' => collect(SubscriptionPayment::METHODS)->map(fn ($label, $key) => ['key' => $key, 'label' => $label, 'number' => config("nentix.payment_numbers.$key")])->values(),
            'accountName' => config('nentix.payment_name'),
            'canTrial' => $organization->status !== Organization::STATUS_TRIAL && ($organization->plan ?: 'gratuit') === 'gratuit' && ! self::hadTrial($organization),
        ]);
    }

    public function trial(Request $request): RedirectResponse
    {
        // Accès créé avec un numéro : l'e-mail (reçus et rapports) est facultatif.
        $data = $request->validate([
            'email' => [filled($request->user()->phone) ? 'nullable' : 'required', 'email:rfc', 'max:190'],
            'plan' => ['nullable', 'in:'.implode(',', self::PAID)],
        ]);
        $organization = $request->user()->organization;
        if ($organization->status === Organization::STATUS_TRIAL || ($organization->plan ?: 'gratuit') !== 'gratuit' || self::hadTrial($organization)) {
            return back()->with('error', 'Votre essai ou votre offre est déjà en cours.');
        }

        Billing::startTrial($organization, $request->user(), ($data['email'] ?? null) ?: $request->user()->email, $data['plan'] ?? null);

        return back()->with('success', 'Essai de '.Organization::TRIAL_DAYS.' jours démarré : tous les outils sont débloqués.');
    }

    public function pay(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'plan' => ['required', Rule::in(self::PAID)],
            'cycle' => ['required', Rule::in(array_keys(Billing::CYCLES))],
            'method' => ['nullable', Rule::in(array_keys(SubscriptionPayment::METHODS))],
        ]);

        $payment = Billing::request($request->user()->organization, $data['plan'], $data['cycle'], $data['method'] ?? null);

        return back()->with('success', 'Demande enregistrée : payez '.number_format($payment->amount, 0, ',', ' ').' F en indiquant votre code client '.$request->user()->organization->client_code.'.');
    }

    /** Un seul essai par entreprise. */
    /** Un seul essai par compte Belyah : toutes les vitrines du même numéro comptent. */
    public static function hadTrial(Organization $organization): bool
    {
        $ids = DB::table('marketplace_account_organization')
            ->whereIn('marketplace_account_id', DB::table('marketplace_account_organization')->where('organization_id', $organization->id)->select('marketplace_account_id'))
            ->pluck('organization_id')->push($organization->id)->unique();

        return PlatformLog::whereIn('organization_id', $ids)->whereIn('action', ['organization.trial_started', 'organization.downgraded'])->exists()
            || Organization::whereIn('id', $ids)->whereKeyNot($organization->id)->where('status', Organization::STATUS_TRIAL)->exists();
    }

    public function cancel(Request $request): RedirectResponse
    {
        SubscriptionPayment::where('organization_id', $request->user()->organization_id)->where('status', 'pending')->update(['status' => 'cancelled']);

        return back();
    }
}
