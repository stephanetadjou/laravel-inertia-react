<?php

use App\Models\Appointment;
use App\Models\CatalogItem;
use App\Models\Contact;
use App\Models\KnowledgeEntry;
use App\Models\MarketplaceAccount;
use App\Models\Organization;
use App\Models\Store;
use App\Models\Task;
use App\Models\User;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Services\Billing;
use App\Services\FahberChat;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

/*
 * ConnectlyX : compte par code WhatsApp (OTP) et plusieurs entreprises par compte,
 * comme des pages (ex. un groupe qui ajoute Adidas, Carré, Grand Store).
 */

beforeEach(function () {
    Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.OUT']]])]);
    config(['services.meta_whatsapp.token' => 'tok', 'services.meta_whatsapp.phone_number_id' => '111222', 'services.fahber.otp_required' => true]);
    // Plusieurs connexions par test : les quotas par minute sont testés ailleurs.
    $this->withoutMiddleware(ThrottleRequests::class);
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
            'whatsapp' => '077999888', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Prestation', 'price' => 10000]],
        ])->assertCreated();
    }

    $this->getJson('/api/public/v1/marketplace/me', ['Authorization' => "Bearer {$token}"])
        ->assertJsonCount(2, 'account.businesses')
        ->assertJsonPath('account.businesses.0.name', 'Adidas Glass');
    expect(Organization::where('name', 'Carré Centre-ville')->first()->marketplace_listed)->toBeTrue();
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_entreprise_cree'
        && $r['to'] === '24177999888' && str_contains(json_encode($r->data()), 'Carr'));
});

it('books a slot inside ConnectlyX, warns the manager and lists it in Mes RDV', function () {
    require_once __DIR__.'/../Support/AssistantHelpers.php';
    $org = asOrg();
    $org->forceFill(['marketplace_listed' => true, 'sector' => 'beaute'])->save();
    $store = asStore($org);
    $store->forceFill(['booking_phone' => '24166000001'])->save();
    $service = CatalogItem::create(['organization_id' => $org->id, 'type' => 'service', 'name' => 'Shooting famille', 'price' => 20000, 'duration_minutes' => 60, 'active' => true, 'bookable_online' => true]);
    $token = fahberLogin($this, '077111222', 'Mme Ndong');

    $slots = $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}/slots?store={$store->id}&items[]={$service->id}")->assertOk()->json();
    expect($slots['slots'])->not->toBeEmpty();

    $res = $this->withHeader('Authorization', "Bearer {$token}")->postJson("/api/public/v1/marketplace/businesses/{$org->slug}/book", [
        'store' => $store->id, 'items' => [$service->id], 'date' => $slots['date'], 'time' => $slots['slots'][0],
    ])->assertCreated()->assertJsonPath('appointment.service', 'Shooting famille');

    expect(Appointment::sole()->customer->phone_e164)->toBe('24177111222');
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_alerte_gerant' && $r['to'] === '24166000001');

    $this->getJson('/api/public/v1/marketplace/me/appointments', ['Authorization' => "Bearer {$token}"])
        ->assertJsonCount(1, 'appointments')->assertJsonPath('appointments.0.cancellable', true);
    $this->postJson('/api/public/v1/marketplace/appointments/'.$res->json('appointment.cancel_token').'/cancel')->assertOk();
    expect(Appointment::sole()->status)->toBe('cancelled');
});

it('lets the business assistant answer inside the app and hands unknown questions to the team', function () {
    require_once __DIR__.'/../Support/AssistantHelpers.php';
    config(['clientlyx_ai.enabled' => false]);
    $org = asOrg();
    $org->forceFill(['marketplace_listed' => true, 'sector' => 'beaute'])->save();
    $store = asStore($org);
    $store->forceFill(['booking_phone' => '24166000001'])->save();
    KnowledgeEntry::create(['organization_id' => $org->id, 'section' => 'regles', 'title' => 'Moyens de paiement', 'content' => 'Nous acceptons espèces, Airtel Money et Moov Money.']);
    $token = fahberLogin($this, '077333444', 'Paul');
    $auth = ['Authorization' => "Bearer {$token}"];

    $this->postJson("/api/public/v1/marketplace/businesses/{$org->slug}/messages", ['body' => 'Je peux payer par Airtel Money ?'], $auth)
        ->assertCreated()->assertJsonPath('messages.1.origin', 'assistant')
        ->assertJsonPath('messages.1.body', 'Nous acceptons espèces, Airtel Money et Moov Money.');

    $this->postJson("/api/public/v1/marketplace/businesses/{$org->slug}/messages", ['body' => 'Faites-vous des séances sous-marines en piscine ?'], $auth)
        ->assertCreated()->assertJsonPath('messages.1.body', FahberChat::HANDOVER);
    expect(Task::where('kind', 'learn_question')->count())->toBe(1);
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_alerte_gerant' && $r['to'] === '24166000001');

    $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}/messages", $auth)->assertJsonCount(4, 'messages');
    $this->getJson('/api/public/v1/marketplace/me/conversations', $auth)->assertJsonCount(1, 'conversations');
});

it('publishes a resident request, counts matching businesses and collects replies', function () {
    $tutor = Organization::factory()->create(['name' => 'Studio Éclat', 'sector' => 'pro', 'activity' => 'Photographe et vidéaste', 'marketplace_listed' => true]);
    // Hors des univers de ConnectlyX : jamais proposé.
    $school = Organization::factory()->create(['name' => 'Cours Savoir+', 'sector' => 'formation', 'marketplace_listed' => true]);
    Store::factory()->create(['organization_id' => $school->id, 'city' => 'Libreville']);
    Store::factory()->create(['organization_id' => $tutor->id, 'city' => 'Libreville']);
    $token = fahberLogin($this, '077444555', 'Awa Ndong');

    $res = $this->postJson('/api/public/v1/marketplace/requests', [
        'category' => 'image', 'title' => 'Photographe pour un mariage le 20 décembre', 'city' => 'Libreville', 'district' => 'Petro', 'budget' => '5 000 F/h',
    ], ['Authorization' => "Bearer {$token}"])->assertCreated()->assertJsonPath('request.matches_count', 1);
    $id = $res->json('request.id');
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_annonce_publiee' && $r['to'] === '24177444555');

    // Liste publique : sans numéro ; le fil d'accueil n'affiche plus les annonces.
    $this->getJson('/api/public/v1/marketplace/requests')->assertJsonPath('requests.0.author', 'Awa')->assertJsonMissing(['phone' => '24177444555']);
    expect(collect($this->getJson('/api/public/v1/marketplace/feed')->json('items'))->pluck('kind'))->not->toContain('request');

    // Liste floutée tant que non débloquée.
    $this->getJson("/api/public/v1/marketplace/requests/{$id}", ['Authorization' => "Bearer {$token}"])
        ->assertJsonPath('unlocked', false)->assertJsonPath('matches.0.sector_label', fn ($v) => is_string($v))->assertJsonMissingPath('matches.0.name');

    $helper = fahberLogin($this, '077666777', 'Marc Obame');
    $this->postJson("/api/public/v1/marketplace/requests/{$id}/reply", ['body' => 'Photographe de mariage, disponible le 20 décembre.'], ['Authorization' => "Bearer {$helper}"])->assertCreated();
    $this->getJson("/api/public/v1/marketplace/requests/{$id}", ['Authorization' => "Bearer {$token}"])
        ->assertJsonPath('replies.0.name', 'Marc Obame')->assertJsonPath('replies.0.phone', '24177666777');
});

it('lets the owner place a business on the map and exposes its position', function () {
    $token = fahberLogin($this, '077888999', 'Grâce');
    $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Studio Lumière', 'univers' => 'image', 'activity' => 'Photographe et vidéaste', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077888999', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Prestation', 'price' => 10000]],
    ])->assertCreated();
    $slug = Organization::where('name', 'Studio Lumière')->value('slug');

    $this->postJson("/api/public/v1/marketplace/me/businesses/{$slug}/location", ['lat' => 0.3901, 'lng' => 9.4544], ['Authorization' => "Bearer {$token}"])->assertOk();
    $this->getJson("/api/public/v1/marketplace/businesses/{$slug}")->assertJsonPath('stores.0.lat', 0.3901);
    $this->getJson('/api/public/v1/marketplace/businesses')->assertJsonPath('businesses.0.point.lng', 9.4544);

    // Une entreprise d'un autre compte ne peut pas être déplacée.
    $other = fahberLogin($this, '077000111', 'Autre');
    $this->postJson("/api/public/v1/marketplace/me/businesses/{$slug}/location", ['lat' => 1, 'lng' => 1], ['Authorization' => "Bearer {$other}"])->assertForbidden();
});

it('lets the owner manage the showcase from the app', function () {
    Storage::fake('public');
    $token = fahberLogin($this, '077121212', 'Awa');
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Awa', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077121212', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Prestation', 'price' => 10000]]], $auth)->assertCreated();
    $org = Organization::where('name', 'Salon Awa')->first();
    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage";

    $this->postJson("{$base}/profile", ['slogan' => 'Vos tresses tiennent', 'problem' => 'Pas d’attente'], $auth)->assertOk();
    $this->post("{$base}/items", ['type' => 'service', 'name' => 'Tresses', 'price' => 15000, 'duration_minutes' => 180, 'bookable' => 1, 'photo' => UploadedFile::fake()->image('t.jpg')], $auth + ['Accept' => 'application/json'])->assertCreated();
    $this->postJson("{$base}/hours", ['hours' => ['1' => ['open' => '09:00', 'close' => '18:00'], '7' => null]], $auth)->assertOk();
    $this->postJson("{$base}/deals", ['title' => 'Tresses -20 %', 'price' => 12000, 'old_price' => 15000, 'ends_on' => today()->addDays(5)->toDateString()], $auth)->assertCreated();

    $this->getJson($base, $auth)->assertOk()
        ->assertJsonPath('business.slogan', 'Vos tresses tiennent')
        ->assertJsonPath('items.0.bookable', true)
        ->assertJsonPath('deals.0.title', 'Tresses -20 %')
        ->assertJsonPath('hours.1.open', '09:00');

    // Un autre compte n'a pas accès.
    $other = fahberLogin($this, '077343434', 'Paul');
    $this->getJson($base, ['Authorization' => "Bearer {$other}"])->assertForbidden();
});

it('ouvre un compte avec le seul numéro quand le code WhatsApp n’est pas exigé', function () {
    config(['services.fahber.otp_required' => false]);

    $this->postJson('/api/public/v1/marketplace/auth/code', ['phone' => '077123456'])->assertUnprocessable()->assertJsonValidationErrors('name');

    $token = $this->postJson('/api/public/v1/marketplace/auth/code', ['phone' => '077123456', 'name' => 'Awa Ndong'])
        ->assertOk()->assertJsonPath('sent', false)->assertJsonPath('account.name', 'Awa Ndong')->json('token');

    $this->withToken($token)->getJson('/api/public/v1/marketplace/me')->assertOk()->assertJsonPath('account.name', 'Awa Ndong');
    Http::assertNotSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_code');
    expect(MarketplaceAccount::count())->toBe(1);
});

it('exige au moins un service quand l’entreprise est créée depuis l’app', function () {
    $token = fahberLogin($this, '077454545', 'Lina');
    $payload = ['organization_name' => 'Chez Lina', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077454545', 'terms' => true];

    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', $payload)
        ->assertUnprocessable()->assertJsonValidationErrors(['items' => 'Ajoutez au moins un service ou un produit.']);

    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', $payload + ['items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000, 'duration_minutes' => 120]]])->assertCreated();
    expect(CatalogItem::where('name', 'Tresses')->value('price'))->toEqual(15000);
    $slug = Organization::where('name', 'Chez Lina')->value('slug');
    $this->withToken($token)->getJson("/api/public/v1/marketplace/me/businesses/{$slug}/manage")
        ->assertJsonPath('hours.1.open', '09:00')->assertJsonPath('hours.6.close', '18:00')->assertJsonPath('hours.7', null);
});

it('montre seulement les univers de ConnectlyX, avec leur libellé, et crée par univers et métier', function () {
    foreach ([['Salon Awa', 'beaute', null], ['Kiné Plus', 'sante', 'Kinésithérapie'], ['Clinique X', 'sante', 'Cabinet médical'], ['Auto Ecole', 'formation', null], ['Agence Web', 'pro', 'Agence web et informatique']] as [$name, $sector, $activity]) {
        Store::factory()->create(['organization_id' => Organization::factory()->create(['name' => $name, 'sector' => $sector, 'activity' => $activity, 'marketplace_listed' => true])->id, 'city' => 'Libreville']);
    }

    $res = $this->getJson('/api/public/v1/marketplace/businesses')->assertOk();
    expect(collect($res->json('businesses'))->pluck('name')->sort()->values()->all())->toBe(['Kiné Plus', 'Salon Awa']);
    expect(collect($res->json('businesses'))->firstWhere('name', 'Kiné Plus')['sector_label'])->toBe('Vitalité');
    $this->getJson('/api/public/v1/marketplace/businesses?sector=vitalite')->assertJsonCount(1, 'businesses');

    $options = $this->getJson('/api/public/v1/marketplace/options')->json('sectors');
    expect(collect($options)->pluck('value')->all())->toBe(['eclat', 'energie', 'vitalite', 'image']);

    $token = fahberLogin($this, '077565656', 'Nina');
    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Zen Spa', 'univers' => 'vitalite', 'activity' => 'Spa et massages', 'country' => 'GA', 'city' => 'Libreville',
        'whatsapp' => '077565656', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Massage', 'price' => 20000]],
    ])->assertCreated();
    $spa = Organization::where('name', 'Zen Spa')->first();
    expect([$spa->sector, $spa->activity])->toBe(['sante', 'Spa et massages']);

    config(['services.fahber.universes' => 'beaute,fitness']);
    expect(collect($this->getJson('/api/public/v1/marketplace/businesses')->json('businesses'))->pluck('name')->all())->toBe(['Salon Awa']);
});

it('crée une entreprise « Autre » avec un métier libre, rangée dans le bien-être', function () {
    $token = fahberLogin($this, '077232323', 'Rita');
    $payload = ['organization_name' => 'Rita Henné', 'univers' => 'autre', 'country' => 'GA', 'city' => 'Libreville',
        'whatsapp' => '077232323', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Henné mariée', 'price' => 30000]]];

    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', $payload)->assertUnprocessable()->assertJsonValidationErrors('activity');
    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', $payload + ['activity' => 'Henné et tatouage éphémère'])->assertCreated();

    $org = Organization::where('name', 'Rita Henné')->first();
    expect([$org->activity, $org->marketplace_universe, $org->sector])->toBe(['Henné et tatouage éphémère', 'vitalite', 'sante']);
    expect(collect($this->getJson('/api/public/v1/marketplace/businesses?sector=vitalite')->json('businesses'))->pluck('name')->all())->toContain('Rita Henné');
});

it('accueille les coachs indépendants (sans structure) et les nouveaux univers', function () {
    $token = fahberLogin($this, '077343434', 'Kevin');
    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Kevin Coach', 'univers' => 'energie', 'activity' => 'Coach sportif à domicile', 'profile' => 'independant', 'modes' => ['domicile', 'en_ligne'],
        'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077343434', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Suivi 1 mois', 'price' => 40000]],
    ])->assertCreated();
    $this->withToken($token)->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Optique Vision', 'univers' => 'vitalite', 'activity' => 'Opticien',
        'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077343434', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Examen de vue', 'price' => 10000]],
    ])->assertCreated();

    $list = collect($this->getJson('/api/public/v1/marketplace/businesses')->json('businesses'))->keyBy('name');
    expect($list['Kevin Coach']['profile'])->toBe('independant')
        ->and($list['Kevin Coach']['modes'])->toBe(['domicile', 'en_ligne'])
        ->and($list['Optique Vision']['profile'])->toBe('structure')
        ->and($list['Optique Vision']['sector_label'])->toBe('Vitalité');
    expect(Organization::where('name', 'Optique Vision')->value('sector'))->toBe('optique');
});

it('lets a coach sell by session, pack, month or year and receive plan requests', function () {
    $token = fahberLogin($this, '077454546', 'Kevin');
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Kevin Coach', 'univers' => 'energie', 'activity' => 'Coach sportif à domicile', 'profile' => 'independant', 'modes' => ['domicile'],
        'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077454546', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Séance', 'price' => 10000]],
    ], $auth)->assertCreated();
    $org = Organization::where('name', 'Kevin Coach')->first();
    expect($org->hasModule('rdv'))->toBeTrue()->and($org->hasModule('abonnements'))->toBeTrue();
    $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}")->assertJsonPath('bookable', true);

    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage";
    $this->postJson("{$base}/plans", ['name' => 'Pack 10 séances', 'period' => 'sessions', 'price' => 80000], $auth)->assertUnprocessable()->assertJsonValidationErrors('sessions_count');
    $this->postJson("{$base}/plans", ['name' => 'Pack 10 séances', 'period' => 'sessions', 'sessions_count' => 10, 'price' => 80000], $auth)->assertCreated();
    $this->postJson("{$base}/plans", ['name' => 'Suivi mensuel', 'period' => 'month', 'price' => 40000], $auth)->assertCreated();
    $this->postJson("{$base}/plans", ['name' => 'Suivi annuel', 'period' => 'year', 'price' => 400000], $auth)->assertCreated();

    $plans = $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}")->json('plans');
    expect(collect($plans)->pluck('label')->all())->toBe(['10 séances : 80 000 FCFA', '40 000 FCFA / mois', '400 000 FCFA / an']);

    $client = fahberLogin($this, '077565657', 'Awa');
    $this->postJson("/api/public/v1/marketplace/businesses/{$org->slug}/plans/{$plans[1]['id']}/request", ['message' => 'Je veux perdre 5 kg'], ['Authorization' => "Bearer {$client}"])->assertCreated();
    expect(Task::where('organization_id', $org->id)->where('title', 'like', '%Suivi mensuel%')->exists())->toBeTrue();
    Http::assertSent(fn (HttpRequest $r) => ($r['template']['name'] ?? null) === 'fahber_alerte_gerant' && $r['to'] === '24177454546');

    $this->deleteJson("{$base}/plans/{$plans[0]['id']}", [], $auth)->assertOk();
    $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}")->assertJsonCount(2, 'plans');
});

it('propose des bons plans sur les heures creuses du planning', function () {
    $this->travelTo(now()->startOfWeek()->setTime(8, 0)); // lundi : mardi à dimanche à venir
    $token = fahberLogin($this, '077565656', 'Awa');
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Creux', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077565656', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000]]], $auth)->assertCreated();
    $org = Organization::where('name', 'Salon Creux')->first();
    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage";
    $week = collect(range(1, 7))->mapWithKeys(fn ($d) => [(string) $d => ['open' => '09:00', 'close' => '18:00']])->all();
    $this->postJson("{$base}/hours", ['hours' => $week], $auth)->assertOk();

    $r = $this->getJson("{$base}/quiet", $auth)->assertOk();
    $first = $r->json('periods.0');
    expect($first)->not->toBeNull()
        ->and($first['rate'])->toBe(0)
        ->and($first['offer']['title'])->toContain('-20 % sur Tresses')
        ->and($first['offer']['price'])->toBe(12000)
        ->and($first['offer']['old_price'])->toBe(15000)
        ->and($first['date'] > today()->toDateString())->toBeTrue();

    // Le bon plan proposé se publie tel quel.
    $this->postJson("{$base}/deals", array_filter($first['offer'], fn ($v) => $v !== null), $auth)->assertCreated();
});

it('garde la couleur de vitrine choisie à la création et modifiable dans Gérer', function () {
    $token = fahberLogin($this, '077787878', 'Awa');
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Couleur', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077787878', 'terms' => true, 'color' => '#0E5560', 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000]]], $auth)->assertCreated();
    $org = Organization::where('name', 'Salon Couleur')->first();
    expect($org->marketplace_color)->toBe('#0E5560');

    $base = "/api/public/v1/marketplace/me/businesses/{$org->slug}/manage";
    $this->postJson("{$base}/profile", ['color' => 'rouge'], $auth)->assertUnprocessable()->assertJsonValidationErrors('color');
    $this->postJson("{$base}/profile", ['color' => '#7A1020'], $auth)->assertOk();
    $this->getJson($base, $auth)->assertJsonPath('business.color', '#7A1020');
    $this->postJson("{$base}/profile", ['color' => ''], $auth)->assertOk();
    expect($org->fresh()->marketplace_color)->toBeNull();
});

it('crée la carte digitale avec la vitrine et la renvoie pour le lien court', function () {
    $token = fahberLogin($this, '077454545', 'Awa');
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Carte', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077454545', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000]]], $auth)->assertCreated();
    $org = Organization::where('name', 'Salon Carte')->first();
    $card = DigitalCard::where('organization_id', $org->id)->first();

    expect($card)->not->toBeNull()->and($card->company)->toBe('Salon Carte');
    $this->getJson("/api/public/v1/marketplace/businesses/{$org->slug}")->assertJsonPath('card_url', $card->publicUrl());
    $this->getJson("/api/public/v1/marketplace/me/businesses/{$org->slug}/manage", $auth)->assertJsonPath('business.card_url', $card->publicUrl());
});

it('comprend une recherche en langage courant sans IA', function () {
    config(['clientlyx_ai.enabled' => false]);
    Store::factory()->create(['city' => 'Libreville']);

    $r = $this->getJson('/api/public/v1/marketplace/ask?q='.urlencode('je cherche un coach sportif à domicile à Libreville le soir moins de 10000'))->assertOk();
    expect($r->json('filters'))->toMatchArray(['univers' => 'energie', 'ville' => 'Libreville', 'quand' => 'evening', 'prix' => 10000, 'type' => 'coach'])
        ->and($r->json('filters.q'))->toContain('coach')
        ->and($r->json('message'))->toContain('Libreville')
        ->and($r->json('ai'))->toBeFalse();

    $this->getJson('/api/public/v1/marketplace/ask?q=massage relaxant')->assertJsonPath('filters.univers', 'vitalite');
    $this->getJson('/api/public/v1/marketplace/ask')->assertUnprocessable();
});

it('asks for an email or number and a password before opening Belyah Pro, then sends to the login page', function () {
    $token = fahberLogin($this);
    $auth = ['Authorization' => "Bearer {$token}"];
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Pont', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077343434', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 10000]]], $auth)->assertCreated();
    $org = Organization::where('name', 'Salon Pont')->first();
    $owner = $org->users()->first();
    expect($owner->hasLoginAccess())->toBeFalse()->and($org->client_code)->toStartWith('BY');

    // Premier passage : pas d'essai automatique, page « Créer mon accès ».
    $url = $this->postJson("/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/bridge", [], $auth)
        ->assertOk()->assertJsonPath('has_access', false)->json('url');
    expect($org->fresh()->status)->not->toBe(Organization::STATUS_TRIAL);
    $this->get(parse_url($url, PHP_URL_PATH))->assertRedirect(route('belyah.access', ['marque' => 'belyah']));
    $this->assertGuest();
    $this->get('/acces')->assertOk();
    $this->post('/acces', ['login' => '077 45 45 45', 'password' => 'Belyah-2026!', 'password_confirmation' => 'Belyah-2026!'])
        ->assertRedirect(route('settings.offer'));
    $this->assertAuthenticatedAs($owner);
    expect($owner->fresh()->phone)->toBe('24177454545');

    // Lien à usage unique.
    $this->get(parse_url($url, PHP_URL_PATH))->assertRedirect(route('login'));

    // Session ouverte : directement au logiciel.
    $url = $this->postJson("/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/bridge", [], $auth)->assertJsonPath('has_access', true)->json('url');
    $this->get(parse_url($url, PHP_URL_PATH))->assertRedirect(route('dashboard.index'));

    // Session fermée : page de connexion, avec le numéro et le mot de passe.
    auth()->logout();
    $url = $this->postJson("/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/bridge", [], $auth)->json('url');
    $this->get(parse_url($url, PHP_URL_PATH))->assertRedirect(route('login', ['marque' => 'belyah']));
    $this->assertGuest();
    $this->get('/acces')->assertForbidden();
    $this->post('/login', ['email' => '077454545', 'password' => 'Belyah-2026!'])->assertRedirect(route('dashboard.index'));
    $this->assertAuthenticatedAs($owner);

    // Une entreprise d'un autre compte : refusé.
    $other = fahberLogin($this, '077000222', 'Autre');
    $this->postJson("/api/public/v1/marketplace/me/businesses/{$org->slug}/manage/bridge", [], ['Authorization' => "Bearer {$other}"])->assertForbidden();
});

it('uses the fixed client code in Mobile Money payment references', function () {
    $org = Organization::factory()->create();
    $first = Billing::request($org, 'solo', 'month', null);
    $second = Billing::request($org, 'equipe', 'month', null);

    expect($org->client_code)->toMatch('/^BY\d{5}$/')
        ->and($first->reference)->toBe($org->client_code.'-1')
        ->and($second->reference)->toBe($org->client_code.'-2');
});

it('falls back to the subscribed plan once the trial has ended', function () {
    $org = Organization::factory()->create(['status' => Organization::STATUS_TRIAL, 'plan' => 'gratuit', 'trial_ends_at' => now()->addDay()]);
    expect($org->pack())->toBe(config('nentix.trial_pack'));
    $org->trial_ends_at = now()->subDay();
    expect($org->pack())->toBe('gratuit');
});

it('pauses the assistant for 2 hours when the manager answers on the showcase chat', function () {
    $client = fahberLogin($this, '077565656', 'Cliente');
    $pro = fahberLogin($this, '077676767', 'Gérante');
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Pause', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077787878', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 10000]]], ['Authorization' => "Bearer {$pro}"])->assertCreated();
    $slug = Organization::where('name', 'Salon Pause')->value('slug');
    $clientId = MarketplaceAccount::where('name', 'Cliente')->value('id');

    $this->postJson("/api/public/v1/marketplace/businesses/{$slug}/messages", ['body' => 'Bonjour'], ['Authorization' => "Bearer {$client}"])->assertCreated()->assertJsonCount(2, 'messages');
    $this->postJson("/api/public/v1/marketplace/me/businesses/{$slug}/manage/conversations/{$clientId}", ['body' => 'Je vous réponds moi-même'], ['Authorization' => "Bearer {$pro}"])->assertCreated();

    $contact = Contact::where('phone_e164', MarketplaceAccount::find($clientId)->phone)->sole();
    expect($contact->bot_paused_until->between(now()->addHours(2)->subMinute(), now()->addHours(2)->addMinute()))->toBeTrue();
    $this->postJson("/api/public/v1/marketplace/businesses/{$slug}/messages", ['body' => 'Merci'], ['Authorization' => "Bearer {$client}"])->assertCreated()->assertJsonCount(1, 'messages');
});

it('lists published showcases for search engines and gives public figures', function () {
    $token = fahberLogin($this);
    $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => 'Salon Seo', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077585858', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 15000, 'duration_minutes' => 180]]], ['Authorization' => "Bearer {$token}"])->assertCreated();
    Organization::where('name', 'Salon Seo')->update(['marketplace_listed' => true]);

    $this->getJson('/api/public/v1/marketplace/seo')->assertOk()
        ->assertJsonPath('businesses.0.name', 'Salon Seo')
        ->assertJsonPath('businesses.0.cities.0', 'Libreville')
        ->assertJsonPath('businesses.0.services.0.name', 'Tresses')
        ->assertJsonPath('businesses.0.services.0.price', 15000);

    $this->getJson('/api/public/v1/marketplace/stats')->assertOk()
        ->assertJsonPath('pros', 1)->assertJsonPath('appointments', 0)->assertJsonPath('cities', 1);
});

it('limits a WhatsApp number to 3 showcases unless the platform admin raises it', function () {
    $token = fahberLogin($this);
    $auth = ['Authorization' => "Bearer {$token}"];
    $create = fn (string $name) => $this->postJson('/api/public/v1/marketplace/businesses', ['organization_name' => $name, 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville', 'whatsapp' => '077616161', 'terms' => true, 'items' => [['type' => 'service', 'name' => 'Tresses', 'price' => 10000]]], $auth);

    foreach (['Salon Un', 'Salon Deux', 'Salon Trois'] as $name) {
        $create($name)->assertCreated();
    }
    $create('Salon Quatre')->assertStatus(422)->assertJsonPath('code', 'business_limit');
    $this->getJson('/api/public/v1/marketplace/me', $auth)->assertJsonPath('account.can_create_business', false)->assertJsonPath('account.business_limit', 3);

    $admin = User::factory()->create(['is_platform_admin' => true]);
    $org = Organization::where('name', 'Salon Un')->first();
    $this->actingAs($admin)->put("/admin/organizations/{$org->id}/business-limit", ['limit' => 5])->assertRedirect();
    $create('Salon Quatre')->assertCreated();
});
