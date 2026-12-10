<?php

use App\Models\MarketplaceTip;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.OUT']]])]);
    config(['services.meta_whatsapp.token' => 'tok', 'services.meta_whatsapp.phone_number_id' => '111222', 'services.fahber.otp_required' => true]);
    $this->withoutMiddleware(ThrottleRequests::class);
});

function tipOwner(object $test): array
{
    $test->postJson('/api/public/v1/marketplace/auth/code', ['phone' => '077454545', 'name' => 'Awa'])->assertOk();
    $code = null;
    Http::assertSent(function (HttpRequest $r) use (&$code) {
        $code = $r['template']['components'][0]['parameters'][0]['text'] ?? $code;

        return true;
    });
    $token = $test->postJson('/api/public/v1/marketplace/auth/verify', ['phone' => '077454545', 'code' => $code, 'name' => 'Awa'])->json('token');
    $auth = ['Authorization' => "Bearer {$token}"];
    $test->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Awa', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077454545', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 10000]]], $auth)->assertCreated();

    return [$auth, Organization::where('name', 'Salon Awa')->first()];
}

$tip = fn (string $title = 'Comment garder ses tresses propres ?') => [
    'trade' => 'tresses', 'theme' => 'entretien', 'title' => $title,
    'summary' => 'Un cuir chevelu propre fait durer les tresses et évite les démangeaisons.',
    'steps' => [['title' => 'Spray léger', 'text' => 'Tous les deux jours.'], ['title' => 'Foulard la nuit', 'text' => 'En satin.']],
];

it('lists the generic Belyah tips by universe, trade and theme', function () {
    $res = $this->getJson('/api/public/v1/marketplace/tips')->assertOk();

    expect(count($res->json('tips')))->toBeGreaterThan(30)
        ->and(collect($res->json('tips'))->pluck('univers')->unique()->sort()->values()->all())->toBe(['eclat', 'energie', 'image', 'vitalite'])
        ->and($res->json('tips.0.author'))->toBeNull();
});

it('lets a pro write a tip, published only after review', function () use ($tip) {
    [$auth, $org] = tipOwner($this);
    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/tips";

    $this->postJson($base, $tip(), $auth)->assertOk();
    $saved = MarketplaceTip::where('organization_id', $org->id)->sole();
    expect($saved->status)->toBe('pending')->and($saved->univers)->toBe('eclat');
    $this->getJson('/api/public/v1/marketplace/tips')->assertJsonMissing(['slug' => $saved->slug]);

    $admin = User::factory()->create(['is_platform_admin' => true, 'organization_id' => $org->id]);
    $this->actingAs($admin)->put("/admin/tips/{$saved->id}", ['status' => 'rejected'])->assertSessionHasErrors('review_note');
    $this->actingAs($admin)->put("/admin/tips/{$saved->id}", ['status' => 'published'])->assertRedirect();

    $this->getJson('/api/public/v1/marketplace/tips')->assertJsonFragment(['slug' => $saved->slug, 'name' => 'Salon Awa']);
    $this->postJson("/api/public/v1/marketplace/tips/{$saved->slug}/hit", ['kind' => 'click'])->assertOk();
    expect($saved->fresh()->clicks)->toBe(1);

    // Une modification repasse en relecture.
    $this->postJson($base, ['id' => $saved->id] + $tip('Comment laver ses tresses sans les abîmer ?'), $auth)->assertOk();
    expect($saved->fresh()->status)->toBe('pending');
});

it('limits the free showcase to two tips a month', function () use ($tip) {
    [$auth, $org] = tipOwner($this);
    $org->forceFill(['plan' => 'gratuit', 'status' => 'active'])->save();
    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/tips";

    $this->postJson($base, $tip('Première question sur les tresses ?'), $auth)->assertOk();
    $this->postJson($base, $tip('Deuxième question sur les tresses ?'), $auth)->assertOk();
    $this->postJson($base, $tip('Troisième question sur les tresses ?'), $auth)->assertStatus(422)->assertJsonPath('code', 'tip_limit');
    $this->getJson($base, $auth)->assertJsonPath('remaining', 0);
});
