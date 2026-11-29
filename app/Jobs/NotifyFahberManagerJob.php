<?php

namespace App\Jobs;

use App\Models\Contact;
use App\Services\FahberAuth;
use App\Services\WhatsAppApiException;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Prévient le gérant, sur son WhatsApp et depuis le numéro Fahber, qu'une
 * discussion de la vitrine a besoin de lui (RDV pris, question à reprendre,
 * demande de rappel…). Hors fenêtre de 24 h, seul le modèle approuvé
 * (services.fahber.manager_template : {{1}} entreprise, {{2}} client,
 * {{3}} motif, {{4}} lien Gérer, {{5}} lien WhatsApp du client) peut partir.
 */
class NotifyFahberManagerJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120];

    public function __construct(public int $contactId, public string $reason) {}

    public function handle(): void
    {
        $contact = Contact::with(['store.organization', 'relayStore'])->find($this->contactId);
        $relay = $contact?->relayStore;
        $manager = $contact?->store?->bookingPhone();

        if ($contact === null || $relay === null || $manager === null || $manager === $contact->phone_e164) {
            return;
        }

        $business = $contact->store->organization->name ?? $contact->store->name;
        $client = trim(($contact->name ?: 'Client').' (+'.$contact->phone_e164.')');
        $reason = Str::limit($this->reason, 300);
        $whatsapp = $relay->whatsappClient();

        try {
            // Le gérant a écrit au numéro Fahber depuis moins de 24 h : message libre.
            $windowOpen = Contact::where('store_id', $relay->id)->where('phone_e164', $manager)
                ->where('last_inbound_at', '>=', now()->subDay())->exists();

            if ($windowOpen) {
                $whatsapp->sendText($manager, "Fahber · {$business}\n{$reason}\nClient : {$client}\nRépondez-lui dans ClientlyX › Discussions.");

                return;
            }

            $whatsapp->sendTemplate(
                $manager,
                (string) config('services.fahber.manager_template'),
                (string) config('services.fahber.template_language'),
                FahberAuth::managerParams($business, (string) $contact->store->organization?->slug, (string) ($contact->name ?: 'Client'), (string) $contact->phone_e164, $this->reason),
            );
        } catch (WhatsAppApiException $e) {
            Log::warning('Fahber : gérant non prévenu', ['contact_id' => $contact->id, 'error' => $e->getMessage()]);
        }
    }
}
