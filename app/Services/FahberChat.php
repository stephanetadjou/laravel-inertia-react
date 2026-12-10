<?php

namespace App\Services;

use App\Jobs\AlertFahberManagerJob;
use App\Models\Contact;
use App\Models\MarketplaceAccount;
use App\Models\Organization;
use App\Models\Store;
use Illuminate\Support\Facades\DB;

/**
 * Discussion dans l'app Belyah entre un compte et une entreprise (sans API
 * WhatsApp de l'entreprise). Le message du client crée ou retrouve sa fiche
 * dans l'établissement (source « marketplace ») ; l'assistant IA répond à
 * partir des fiches de l'entreprise (Assistant::decide, rien n'est envoyé sur
 * WhatsApp) ; une question sans réponse devient une « Question à apprendre »
 * et le gérant est prévenu sur WhatsApp par le numéro de la plateforme.
 */
class FahberChat
{
    public const HANDOVER = 'Je transmets votre question à l’équipe : vous aurez la réponse ici, et le gérant peut aussi vous écrire sur WhatsApp.';

    /** @return list<array<string, mixed>> les messages ajoutés (client puis réponse ; client seul si l'équipe a la main) */
    public function send(MarketplaceAccount $account, Organization $organization, string $body): array
    {
        $store = $organization->stores()->where('is_active', true)->orderBy('id')->first() ?? $organization->stores()->orderBy('id')->firstOrFail();
        $contact = $this->contact($account, $store);

        $history = DB::table('marketplace_messages')->where('marketplace_account_id', $account->id)->where('organization_id', $organization->id)
            ->latest('id')->limit(8)->get(['direction', 'body'])->reverse()
            ->map(fn ($m) => ['role' => $m->direction === 'in' ? 'user' : 'assistant', 'content' => $m->body])->values()->all();

        $in = $this->store($account, $organization, $store, $contact, 'in', 'client', $body);
        // L'équipe a la main (réponse récente ou « Prendre la main ») : pas de réponse automatique.
        if ($contact->bot_paused_until !== null && $contact->bot_paused_until->isFuture()) {
            return [$in];
        }
        $answer = Assistant::decide($organization, $store, $body, [...$history, ['role' => 'user', 'content' => $body]]);

        if ($answer['text'] !== null) {
            // Les fiches du catalogue parlent de WhatsApp : dans l'app, on réserve avec le bouton.
            $text = str_replace('Réservable ici sur WhatsApp : écrivez « RDV ».', 'Réservable ici : touchez « 📅 Réserver ».', $answer['text']);
            $out = $this->store($account, $organization, $store, $contact, 'out', 'assistant', $text);
            foreach ($answer['unanswered'] as $question) {
                Assistant::toLearn($contact, $question, false);
            }
        } else {
            $out = $this->store($account, $organization, $store, $contact, 'out', 'assistant', self::HANDOVER);
            Assistant::toLearn($contact, $body, false);
            AlertFahberManagerJob::dispatch($store->id, 'Question d’un client sur Belyah : « '.mb_substr($body, 0, 200).' »', $account->name, $account->phone);
        }

        return [$in, $out];
    }

    private function contact(MarketplaceAccount $account, Store $store): Contact
    {
        $contact = Contact::where('store_id', $store->id)->where('phone_e164', $account->phone)->first()
            ?? Contact::create(['store_id' => $store->id, 'phone_e164' => $account->phone, 'name' => $account->name, 'consent_status' => 'unknown']);
        $customer = $contact->customer;
        if ($customer !== null && $customer->acquisition_source === null) {
            $customer->forceFill(['acquisition_source' => 'marketplace', 'acquired_at' => now()])->saveQuietly();
        }

        return $contact;
    }

    /** @return array<string, mixed> */
    private function store(MarketplaceAccount $account, Organization $organization, Store $store, Contact $contact, string $direction, string $origin, string $body): array
    {
        $id = DB::table('marketplace_messages')->insertGetId([
            'marketplace_account_id' => $account->id, 'organization_id' => $organization->id, 'store_id' => $store->id, 'contact_id' => $contact->id,
            'direction' => $direction, 'origin' => $origin, 'body' => mb_substr($body, 0, 4000), 'created_at' => now(), 'updated_at' => now(),
        ]);

        return ['id' => $id, 'direction' => $direction, 'origin' => $origin, 'body' => $body, 'at' => now()->format('Y-m-d\TH:i')];
    }
}
