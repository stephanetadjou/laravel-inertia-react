<?php

use App\Models\Contact;
use App\Models\Organization;
use App\Models\Store;
use App\Models\User;
use App\Services\AutoMessageQuota;
use App\Services\WhatsAppConversation;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config(['services.meta_whatsapp.token' => 'test', 'services.meta_whatsapp.phone_number_id' => '123', 'clientlyx_ai.trial_auto_messages' => 3]);
    Http::fake(['*' => Http::response(['messages' => [['id' => 'wamid.x']]])]);
});

function trialContact(array $store = []): Contact
{
    $organization = Organization::factory()->create([
        'status' => Organization::STATUS_TRIAL, 'trial_ends_at' => now()->addDays(10), 'uses_shared_whatsapp_account' => true,
    ]);

    return Contact::factory()->create(['store_id' => Store::factory()->create($store + ['organization_id' => $organization->id, 'whatsapp_access_token' => null, 'whatsapp_phone_number_id' => null])->id]);
}

it('caps automatic messages during the trial', function () {
    $contact = trialContact();

    foreach (range(1, 4) as $i) {
        WhatsAppConversation::text($contact, "Rappel {$i}", 'auto');
    }

    expect($contact->outboundMessages()->where('status', 'sent')->count())->toBe(3)
        ->and($contact->outboundMessages()->where('status', 'failed')->count())->toBe(1)
        ->and(AutoMessageQuota::used($contact->store->organization))->toBe(3);
});

it('never caps messages sent by the team or the assistant', function () {
    $contact = trialContact();
    $user = User::factory()->create(['organization_id' => $contact->store->organization_id]);

    foreach (range(1, 4) as $i) {
        WhatsAppConversation::text($contact, "Réponse {$i}", 'manual', $user);
        WhatsAppConversation::text($contact, "Assistant {$i}", 'assistant');
    }

    expect($contact->outboundMessages()->where('status', 'sent')->count())->toBe(8)
        ->and(AutoMessageQuota::used($contact->store->organization))->toBe(0);
});

it('does not cap a store using its own Meta account', function () {
    $contact = trialContact(['whatsapp_access_token' => 'own-token', 'whatsapp_phone_number_id' => '999']);

    foreach (range(1, 4) as $i) {
        WhatsAppConversation::text($contact, "Rappel {$i}", 'auto');
    }

    expect($contact->outboundMessages()->where('status', 'sent')->count())->toBe(4);
});

it('does not cap a subscribed organization', function () {
    $contact = trialContact();
    $contact->store->organization->forceFill(['status' => Organization::STATUS_ACTIVE, 'plan' => 'solo', 'trial_ends_at' => null])->save();

    foreach (range(1, 4) as $i) {
        WhatsAppConversation::text($contact->fresh(), "Rappel {$i}", 'auto');
    }

    expect($contact->outboundMessages()->where('status', 'sent')->count())->toBe(4);
});
