<?php

use App\Models\MarketplaceAccount;
use App\Models\Organization;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;

/*
 * Fahber : compte par code WhatsApp (OTP) et plusieurs entreprises par compte,
 * comme des pages (ex. un groupe qui ajoute Adidas, Carré, Grand Store).
 */

beforeEach(function () {
    Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.OUT']]])]);
    config(['services.meta_whatsapp.token' => 'tok', 'services.meta_whatsapp.phone_number_id' => '111222']);
});

function fahberLogin(object $test, string $phone = '077123456', string $name = 'Awa Ndong'): string
{
    $test->postJson('/api/public/v1/marketplace/auth/code', ['phone' => $phone])->assertOk();
    $code = null;
    Http::assertSent(function (HttpRequest $r) use (&$code) {
        if (($r['type'] ?? null) === 'template' && ($r['template']['name'] ?? null) === 'fahber_code') {
            $code = $r['template']['components'][0]['parameters'][0]['text'];
        }

        return true;
    });

    return $test->postJson('/api/public/v1/marketplace/auth/verify', ['phone' => $phone, 'code' => $code, 'name' => $name])
        ->assertOk()->json('token');
}

it('sends a WhatsApp code and opens a session once verified', function () {
    $token = fahberLogin($this);

    expect($token)->toHaveLength(64)
        ->and(MarketplaceAccount::sole()->name)->toBe('Awa Ndong');
    $this->getJson('/api/public/v1/marketplace/me', ['Authorization' => "Bearer {$token}"])
        ->assertOk()->assertJsonPath('account.name', 'Awa Ndong')->assertJsonPath('account.businesses', []);
    $this->getJson('/api/public/v1/marketplace/me')->assertUnauthorized();
});

it('refuses a wrong code and limits attempts', function () {
    $this->postJson('/api/public/v1/marketplace/auth/code', ['phone' => '077123456'])->assertOk();
    $this->postJson('/api/public/v1/marketplace/auth/verify', ['phone' => '077123456', 'code' => '0000', 'name' => 'X'])
        ->assertStatus(422);
    expect(MarketplaceAccount::count())->toBe(0);
});

it('lets one account create several businesses, confirmed on WhatsApp', function () {
    $token = fahberLogin($this, '077999888', 'RetailGroup Fashion');

    foreach (['Adidas Glass', 'Carré Centre-ville'] as $name) {
        $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/public/v1/marketplace/businesses', [
            'organization_name' => $name, 'sector' => 'commerce', 'country' => 'GA', 'city' => 'Libreville',
            'whatsapp' => '077999888', 'terms' => true,
        ])->assertCreated();
    }

    $this->getJson('/api/public/v1/marketplace/me', ['Authorization' => "Bearer {$token}"])
        ->assertJsonCount(2, 'account.businesses')
        ->assertJsonPath('account.businesses.0.name', 'Adidas Glass');
    expect(Organization::where('name', 'Carré Centre-ville')->first()->marketplace_listed)->toBeTrue();
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_entreprise_creee'
        && $r['to'] === '24177999888' && str_contains(json_encode($r->data()), 'Carr'));
});
