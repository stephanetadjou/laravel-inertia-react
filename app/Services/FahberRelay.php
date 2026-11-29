<?php

namespace App\Services;

use App\Jobs\NotifyFahberManagerJob;
use App\Models\Appointment;
use App\Models\Contact;
use App\Models\Organization;
use App\Models\Store;
use App\Models\Task;
use Illuminate\Support\Str;

/**
 * Assistant IA de ConnectlyX sur un numéro WhatsApp unique.
 *
 * Tant que ClientlyX n'est pas Tech Provider, les entreprises de la vitrine ne
 * relient pas leur propre numéro : le client écrit au numéro ConnectlyX depuis la
 * page de l'entreprise, avec un message prérempli qui porte sa référence
 * (« réf. slug », ajoutée par la vitrine : connectlyx/lib/api.ts, waLink). La discussion est rangée chez cette entreprise
 * (contacts.relay_store_id = établissement du numéro ConnectlyX), l'assistant
 * répond avec ses prestations, ses horaires et son agenda, et chaque réponse
 * part du numéro ConnectlyX. Le gérant est prévenu sur son WhatsApp (modèle
 * approuvé) d'un RDV pris ou d'une discussion à reprendre.
 */
class FahberRelay
{
    /** Tâches qui demandent le gérant. */
    public const ALERT_KINDS = ['talk_to_human', 'learn_question', 'callback', 'online_request', 'hot_prospect', 'reschedule'];

    /** Au-delà, sans nouvelle référence, la discussion ne suit plus la dernière entreprise. */
    private const MEMORY_DAYS = 30;

    public static function storeId(): ?int
    {
        $id = config('services.fahber.whatsapp_store_id');

        return filled($id) ? (int) $id : null;
    }

    public static function isRelay(Store $store): bool
    {
        return self::storeId() === $store->id;
    }

    /** Numéro ConnectlyX affiché sur la vitrine (chiffres seuls), ou null s'il n'est pas configuré. */
    public static function number(): ?string
    {
        $number = preg_replace('/\D/', '', (string) config('services.fahber.whatsapp_number'));

        return self::storeId() !== null && $number !== '' ? $number : null;
    }

    /** Référence d'entreprise lue dans le message (« réf. studio-lumiere »). */
    public static function reference(?string $body): ?string
    {
        if ($body === null || ! preg_match('/\br[ée]f\.?\s*[:#]?\s*([a-z0-9][a-z0-9-]{1,80})/iu', $body, $m)) {
            return null;
        }

        return Str::lower($m[1]);
    }

    /**
     * Établissement de l'entreprise à qui le client parle : celle de la
     * référence du message, sinon la dernière à qui il a écrit par ConnectlyX.
     * null = message pour ConnectlyX lui-même.
     */
    public static function target(Store $relay, string $from, ?string $body): ?Store
    {
        $slug = self::reference($body);

        if ($slug !== null) {
            $organization = Organization::where('slug', $slug)->where('marketplace_listed', true)->first();
            $store = $organization?->stores()->where('is_active', true)->orderBy('id')->first();

            if ($store !== null && $store->id !== $relay->id) {
                return $store;
            }
        }

        return Contact::where('relay_store_id', $relay->id)
            ->where('phone_e164', $from)
            ->where('last_inbound_at', '>=', now()->subDays(self::MEMORY_DAYS))
            ->orderByDesc('last_inbound_at')
            ->first()?->store;
    }

    /** Écouteurs : RDV pris et tâches à reprendre sur une discussion ConnectlyX → WhatsApp au gérant. */
    public static function boot(): void
    {
        Task::created(function (Task $task) {
            if (! in_array($task->kind, self::ALERT_KINDS, true) || $task->contact_id === null) {
                return;
            }

            $contact = Contact::find($task->contact_id);
            if ($contact?->relay_store_id !== null) {
                NotifyFahberManagerJob::dispatch($contact->id, $task->title ?: (Task::KINDS[$task->kind] ?? 'Discussion à reprendre'))->afterCommit();
            }
        });

        Appointment::created(function (Appointment $appointment) {
            if ($appointment->customer_id === null) {
                return;
            }

            $contact = Contact::where('customer_id', $appointment->customer_id)
                ->where('store_id', $appointment->store_id)
                ->whereNotNull('relay_store_id')
                ->first();

            if ($contact !== null) {
                $when = $appointment->starts_at?->locale('fr')->isoFormat('ddd D MMM [à] HH[h]mm');
                NotifyFahberManagerJob::dispatch($contact->id, trim("Nouveau RDV : {$appointment->service} {$when}"))->afterCommit();
            }
        });
    }
}
