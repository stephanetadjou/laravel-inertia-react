<?php

use App\Models\Organization;
use App\Models\PlatformLog;
use App\Models\User;
use App\Support\SectorPresets;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Http;

/* Marque du logiciel : les pros venus de Belyah sont en « belyah », avec les modules de leur secteur. */

beforeEach(function () {
    Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.OUT']]])]);
    config(['services.meta_whatsapp.token' => 'tok', 'services.meta_whatsapp.phone_number_id' => '111222', 'services.fahber.otp_required' => true]);
    $this->withoutMiddleware(ThrottleRequests::class);
});

function belyahLogin(object $test, string $phone): array
{
    $test->postJson('/api/public/v1/marketplace/auth/code', ['phone' => $phone])->assertOk();
    $code = null;
    Http::assertSent(function (HttpRequest $r) use (&$code) {
        if (($r['type'] ?? null) === 'template' && ($r['template']['name'] ?? null) === 'fahber_code') {
            $code = $r['template']['components'][0]['parameters'][0]['text'];
        }

        return true;
    });
    $token = $test->postJson('/api/public/v1/marketplace/auth/verify', ['phone' => $phone, 'code' => $code, 'name' => 'Awa'])->assertOk()->json('token');

    return ['Authorization' => "Bearer {$token}"];
}

it('puts a business created from Belyah in the Belyah brand with the modules of its sector', function () {
    $auth = belyahLogin($this, '077121212');
    $this->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Salon Awa', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville',
        'whatsapp' => '077121212', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000]],
    ], $auth)->assertCreated();

    $org = Organization::where('name', 'Salon Awa')->first();
    expect($org->brandKey())->toBe('belyah')->and($org->isBelyah())->toBeTrue();
    foreach ([...SectorPresets::PRESETS['beaute']['modules'], 'catalogue', 'rdv'] as $module) {
        expect($org->hasModule($module))->toBeTrue();
    }
    // Plus de module générique hors secteur (formules) à l'inscription d'un salon.
    expect($org->hasModule('abonnements'))->toBeFalse();
});

it('keeps other businesses in ClientlyX and lets the platform team change the brand', function () {
    $org = Organization::factory()->create(['name' => 'Garage Akanda', 'sector' => 'technique']);
    expect($org->fresh()->brandKey())->toBe('clientlyx');

    $admin = User::factory()->create();
    $admin->forceFill(['is_platform_admin' => true])->save();
    $this->actingAs($admin)->put("/admin/organizations/{$org->id}/brand", ['brand' => 'belyah'])->assertRedirect();

    expect($org->fresh()->brandKey())->toBe('belyah');
    expect(PlatformLog::where('action', 'organization.brand_changed')->exists())->toBeTrue();
    $this->actingAs($admin)->put("/admin/organizations/{$org->id}/brand", ['brand' => 'autre'])->assertSessionHasErrors('brand');
});

it('turns on the ten menu apps for Belyah pros', function () {
    $org = Organization::factory()->create(['sector' => 'beaute']);
    $org->applyBelyahDefaults();
    $org->refresh();

    foreach (['rdv', 'catalogue', 'carte_digitale', 'campagnes'] as $module) {
        expect($org->hasModule($module))->toBeTrue();
    }
    expect($org->brandKey())->toBe('belyah');
});

it('serves the quick chat panel list as JSON', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->getJson('/discussions-quick')->assertOk()->assertJsonStructure(['todo', 'conversations']);
});

it('shows the vitrine statistics page', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->get('/vitrine')->assertOk()->assertInertia(fn ($page) => $page->component('Vitrine/Index')->has('current.view')->has('daily', 30));
});

it('suggests deals for quiet half-days on the vitrine page', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->get('/vitrine')->assertOk()->assertInertia(fn ($page) => $page->has('suggestions'));
});

it('shows the sales performance dashboard', function () {
    $user = User::factory()->create();
    foreach (['day', 'week', 'month'] as $period) {
        $this->actingAs($user)->get("/performance?period={$period}&date=2026-12-03")->assertOk()
            ->assertInertia(fn ($page) => $page->component('Performance/Index')->where('period', $period)->has('kpis.revenue')->has('lines')->has('payments'));
    }
});
