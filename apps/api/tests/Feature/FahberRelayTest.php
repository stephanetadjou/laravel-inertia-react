<?php

use App\Models\Appointment;
use App\Models\CatalogItem;
use App\Models\Contact;
use App\Models\Organization;
use App\Models\Store;
use App\Models\WhatsAppInboundMessage;
use App\Models\WhatsAppOutboundMessage;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;

/*
 * ConnectlyX : un seul numéro WhatsApp sert d'assistant IA à toutes les
 * entreprises de la vitrine. La discussion est rangée chez l'entreprise de la
 * référence, les réponses partent du numéro ConnectlyX, le gérant est prévenu.
 */

require_once __DIR__.'/../Support/AssistantHelpers.php';

beforeEach(function () {
    Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.OUT.'.uniqid()]]])]);
    config(['clientlyx_ai.enabled' => false]);

    $platform = Organization::factory()->create(['sector' => 'pro']);
    $this->fahber = Store::factory()->create([
        'organization_id' => $platform->id,
        'whatsapp_phone_number_id' => '999000111',
        'whatsapp_access_token' => 'token-fahber',
    ]);
    config(['services.fahber.whatsapp_store_id' => $this->fahber->id, 'services.fahber.whatsapp_number' => '+241 60 00 00 00']);

    // Le studio n'a pas l'API WhatsApp : il est seulement sur la vitrine.
    $this->studio = asOrg();
    $this->studio->forceFill(['slug' => 'studio-lumiere', 'sector' => 'pro', 'activity' => 'Photographe et vidéaste', 'marketplace_listed' => true, 'whatsapp_api_enabled' => false])->save();
    $this->studioStore = Store::factory()->create([
        'organization_id' => $this->studio->id,
        'booking_phone' => '24177000001',
        'booking_hours' => array_fill_keys(range(1, 7), ['open' => '08:00', 'close' => '18:00']),
    ]);
});

function fahberText(Store $fahber, string $body, string $from = '24166112233'): void
{
    asMessage($fahber, ['type' => 'text', 'text' => ['body' => $body]], $from);
}

it('files the conversation under the business of the reference and replies from the ConnectlyX number', function () {
    fahberText($this->fahber, 'Bonjour Studio Lumière, je vous écris depuis ConnectlyX (réf. studio-lumiere)');

    $contact = Contact::where('phone_e164', '24166112233')->sole();
    expect($contact->store_id)->toBe($this->studioStore->id)
        ->and($contact->relay_store_id)->toBe($this->fahber->id)
        ->and($contact->customer->acquisition_source)->toBe('marketplace')
        ->and(WhatsAppInboundMessage::sole()->store_id)->toBe($this->studioStore->id);

    // L'assistant a répondu, depuis le numéro ConnectlyX (son Phone Number ID).
    expect(WhatsAppOutboundMessage::where('contact_id', $contact->id)->exists())->toBeTrue();
    Http::assertSent(fn (HttpRequest $r) => str_contains($r->url(), '999000111/messages'));
    Http::assertNotSent(fn (HttpRequest $r) => str_contains($r->url(), '555000333'));

    // La suite de la discussion, sans référence, reste chez le studio.
    fahberText($this->fahber, 'Vous êtes ouverts samedi ?');
    expect(WhatsAppInboundMessage::where('store_id', $this->studioStore->id)->count())->toBe(2)
        ->and(Contact::where('phone_e164', '24166112233')->count())->toBe(1);
});

it('keeps messages without any reference for ConnectlyX itself', function () {
    fahberText($this->fahber, 'Bonjour, c’est quoi ConnectlyX ?');

    expect(Contact::sole()->store_id)->toBe($this->fahber->id)
        ->and(Contact::sole()->relay_store_id)->toBeNull();
});

it('warns the manager on WhatsApp when the assistant books an appointment', function () {
    $service = CatalogItem::create(['organization_id' => $this->studio->id, 'type' => 'service', 'name' => 'Shooting famille', 'price' => 25000, 'duration_minutes' => 60, 'active' => true, 'bookable_online' => true]);

    fahberText($this->fahber, 'Bonjour (réf. studio-lumiere)');
    $contact = Contact::where('phone_e164', '24166112233')->sole();

    Appointment::create([
        'store_id' => $this->studioStore->id, 'customer_id' => $contact->customer_id, 'starts_at' => now()->addDay()->setTime(10, 0),
        'duration_minutes' => 60, 'service' => $service->name, 'status' => 'confirmed', 'source' => Appointment::SOURCE_ONLINE,
    ]);

    Http::assertSent(fn (HttpRequest $r) => str_contains($r->url(), '999000111/messages')
        && ($r['to'] ?? null) === '24177000001'
        && ($r['type'] ?? null) === 'template'
        && str_contains(json_encode($r->data()), 'Shooting famille'));
});

it('gives the ConnectlyX number to the showcase page', function () {
    $this->getJson('/api/public/v1/marketplace/businesses/studio-lumiere')
        ->assertOk()
        ->assertJsonPath('assistant_number', '24160000000');
});
