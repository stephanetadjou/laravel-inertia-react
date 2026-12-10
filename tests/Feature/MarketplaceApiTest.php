<?php

use App\Models\Brand;
use App\Models\CatalogItem;
use App\Models\MarketplaceDeal;
use App\Models\MarketplaceEvent;
use App\Models\Organization;
use App\Models\Store;
use App\Models\Task;
use App\Models\User;
use App\Services\MarketplaceStats;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/* ConnectlyX : API publique de l'annuaire (connectlyx). */

beforeEach(function () {
    $this->organization = Organization::factory()->create([
        'name' => 'Salon Awa',
        'sector' => 'beaute',
        'country' => 'GA',
        'marketplace_listed' => true,
        'marketplace_description' => 'Coiffure et tresses.',
        'whatsapp_api_enabled' => false,
        'booking_settings' => ['enabled' => true],
    ]);
    $brand = Brand::factory()->create(['organization_id' => $this->organization->id]);
    $this->store = Store::factory()->create([
        'organization_id' => $this->organization->id, 'brand_id' => $brand->id, 'name' => 'Salon Louis', 'city' => 'Libreville',
        'booking_hours' => [1 => ['open' => '09:00', 'close' => '12:00'], 2 => null, 3 => null, 4 => null, 5 => null, 6 => null, 7 => null],
    ]);
    User::factory()->create(['organization_id' => $this->organization->id]);
    CatalogItem::factory()->create(['organization_id' => $this->organization->id, 'name' => 'Tresses', 'price' => 15000, 'duration_minutes' => 120]);

    // Entreprise qui n'a pas publié sa vitrine : jamais visible.
    $this->hidden = Organization::factory()->create(['name' => 'Garage Caché', 'marketplace_listed' => false]);
});

it('lists only published businesses with filters', function () {
    $this->getJson('/api/public/v1/marketplace/businesses')
        ->assertOk()
        ->assertJsonCount(1, 'businesses')
        ->assertJsonPath('businesses.0.slug', $this->organization->slug)
        ->assertJsonPath('businesses.0.cities', ['Libreville'])
        ->assertJsonPath('businesses.0.featured', false)
        ->assertJsonPath('filters.countries.0.value', 'GA');

    $this->getJson('/api/public/v1/marketplace/businesses?q=tresses')->assertJsonCount(1, 'businesses');
    $this->getJson('/api/public/v1/marketplace/businesses?city=Douala')->assertJsonCount(0, 'businesses');
    $this->getJson("/api/public/v1/marketplace/businesses/{$this->hidden->slug}")->assertNotFound();
});

it('shows a business with its services and booking link', function () {
    $this->getJson("/api/public/v1/marketplace/businesses/{$this->organization->slug}")
        ->assertOk()
        ->assertJsonPath('services.0.name', 'Tresses')
        ->assertJsonPath('services.0.price', 15000)
        ->assertJsonPath('stores.0.hours.0', ['day' => 1, 'label' => 'Lundi', 'open' => '09:00', 'close' => '12:00'])
        ->assertJsonPath('stores.0.hours.1.open', null)
        ->assertJsonPath('classes', [])
        ->assertJsonPath('booking.url', url("/rdv/{$this->organization->slug}").'?utm_source=connectlyx');
});

it('turns a contact request into a customer and a task', function () {
    $this->postJson("/api/public/v1/marketplace/businesses/{$this->organization->slug}/contact", [
        'name' => 'Estelle', 'phone' => '077 12 34 56', 'message' => 'Disponible samedi ?',
    ])->assertCreated();

    $task = Task::where('organization_id', $this->organization->id)->sole();
    expect($task->kind)->toBe('online_request')
        ->and($task->customer->acquisition_source)->toBe('marketplace');

    $this->postJson("/api/public/v1/marketplace/businesses/{$this->organization->slug}/contact", ['name' => 'Robot', 'phone' => '077123456', 'message' => 'x', 'website' => 'spam'])
        ->assertUnprocessable();
});

it('lets the business publish its showcase from settings', function () {
    Storage::fake('public');
    $user = User::where('organization_id', $this->hidden->id)->first() ?? User::factory()->create(['organization_id' => $this->hidden->id]);

    $this->actingAs($user)->post('/settings/marketplace', ['listed' => true, 'slogan' => str_repeat('x', 200), 'country' => 'CM'])
        ->assertSessionHasErrors('slogan');

    $this->actingAs($user)->post('/settings/marketplace', ['listed' => true, 'slogan' => 'Un travail bien fait', 'description' => 'Garage toutes marques.', 'country' => 'CM', 'logo' => UploadedFile::fake()->image('logo.png')])
        ->assertSessionHasNoErrors();
    Storage::disk('public')->assertExists($this->hidden->fresh()->marketplace_logo);
    expect($this->hidden->fresh()->marketplace_listed)->toBeTrue()->and($this->hidden->fresh()->country)->toBe('CM');
});

it('creates a business in the SaaS from « Ajouter mon entreprise »', function () {
    Storage::fake('public');

    $this->post('/api/public/v1/marketplace/businesses', [
        'organization_name' => 'Barber King', 'sector' => 'beaute', 'country' => 'GA', 'city' => 'Libreville',
        'slogan' => 'La coupe parfaite', 'whatsapp' => '077 11 22 33', 'website' => 'https://barberking.ga',
        'logo' => UploadedFile::fake()->image('logo.png'),
        'items' => [
            ['type' => 'service', 'name' => 'Dégradé', 'price' => 5000, 'duration_minutes' => 30, 'image' => UploadedFile::fake()->image('coupe.jpg')],
            ['type' => 'product', 'name' => 'Cire', 'price' => 3000],
        ],
        'name' => 'Ibrahim', 'email' => 'ibrahim@barberking.test', 'password' => 'Mot-de-passe-2026', 'terms' => '1',
    ], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('slug', 'barber-king');

    $org = Organization::where('slug', 'barber-king')->sole();
    expect($org->plan)->toBe('gratuit')
        ->and($org->marketplace_listed)->toBeTrue()
        ->and($org->hasModule('catalogue'))->toBeTrue()
        ->and($org->stores()->sole()->booking_phone)->toBe('24177112233')
        ->and(User::where('email', 'ibrahim@barberking.test')->value('organization_id'))->toBe($org->id);
    Storage::disk('public')->assertExists($org->marketplace_logo);

    $this->getJson('/api/public/v1/marketplace/businesses/barber-king')
        ->assertJsonPath('slogan', 'La coupe parfaite')
        ->assertJsonPath('website', 'https://barberking.ga')
        ->assertJsonCount(1, 'services')
        ->assertJsonCount(1, 'products');
});

it('publishes a deal of the day from settings and shows it on ConnectlyX', function () {
    $user = User::where('organization_id', $this->organization->id)->first();
    $item = CatalogItem::where('organization_id', $this->organization->id)->first();

    $this->actingAs($user)->post('/settings/marketplace/deals', [
        'title' => '-20 % sur les tresses', 'catalog_item_id' => $item->id, 'price' => 12000, 'old_price' => 15000,
        'starts_on' => today()->toDateString(), 'ends_on' => today()->addDays(60)->toDateString(),
    ])->assertSessionHasErrors('ends_on');

    $this->actingAs($user)->post('/settings/marketplace/deals', [
        'title' => '-20 % sur les tresses', 'catalog_item_id' => $item->id, 'price' => 12000, 'old_price' => 15000,
        'starts_on' => today()->toDateString(), 'ends_on' => today()->addDays(3)->toDateString(),
    ])->assertSessionHasNoErrors();

    $this->getJson('/api/public/v1/marketplace/deals?city=Libreville')
        ->assertOk()
        ->assertJsonPath('deals.0.title', '-20 % sur les tresses')
        ->assertJsonPath('deals.0.item', 'Tresses')
        ->assertJsonPath('deals.0.business.slug', $this->organization->slug);
    $this->getJson('/api/public/v1/marketplace/deals?city=Douala')->assertJsonCount(0, 'deals');
    $this->getJson("/api/public/v1/marketplace/businesses/{$this->organization->slug}")->assertJsonPath('deals.0.price', 12000);

    // Expiré : plus affiché.
    $this->travelTo(today()->addDays(4));
    $this->getJson('/api/public/v1/marketplace/deals')->assertJsonCount(0, 'deals');
});

it('counts visits, views and clicks without personal data and shows them in Ma vitrine', function () {
    $this->postJson('/api/public/v1/marketplace/track', ['type' => 'visit'])->assertOk();
    $this->postJson('/api/public/v1/marketplace/track', ['type' => 'view', 'slug' => $this->organization->slug])->assertOk();
    $this->postJson('/api/public/v1/marketplace/track', ['type' => 'whatsapp', 'slug' => $this->organization->slug])->assertOk();
    $this->postJson('/api/public/v1/marketplace/track', ['type' => 'view', 'slug' => $this->hidden->slug])->assertNotFound();

    $this->getJson('/api/public/v1/marketplace/businesses')->assertJsonPath('visits_today', 1);
    expect(MarketplaceStats::forOrganization($this->organization->id))->toMatchArray(['view' => 1, 'whatsapp' => 1, 'contact' => 0]);

    $user = User::where('organization_id', $this->organization->id)->first();
    $this->actingAs($user)->get('/settings/marketplace/affiche')->assertOk();
});

it('publishes an event and lets the public register on ConnectlyX', function () {
    $user = User::where('organization_id', $this->organization->id)->first();
    $this->actingAs($user)->post('/settings/marketplace/events', [
        'title' => 'Journée tresses', 'starts_at' => now()->addDays(2)->format('Y-m-d\TH:i'), 'city' => 'Libreville', 'capacity' => 2, 'price' => 0,
    ])->assertSessionHasNoErrors();
    $event = MarketplaceEvent::sole();

    $this->getJson('/api/public/v1/marketplace/events?city=Libreville&free=1')->assertJsonPath('events.0.title', 'Journée tresses')->assertJsonPath('events.0.places_left', 2);
    $this->getJson("/api/public/v1/marketplace/businesses/{$this->organization->slug}")->assertJsonPath('events.0.id', $event->id);

    $this->postJson("/api/public/v1/marketplace/events/{$event->id}/register", ['name' => 'Awa', 'phone' => '077 12 34 56', 'seats' => 2])->assertCreated()->assertJsonPath('places_left', 0);
    $this->postJson("/api/public/v1/marketplace/events/{$event->id}/register", ['name' => 'Léa', 'phone' => '066 11 22 33'])->assertUnprocessable()->assertJsonValidationErrors('seats');
    expect(Task::where('organization_id', $this->organization->id)->where('title', 'like', '%Journée tresses%')->count())->toBe(1);
});

it('builds the home feed with sponsored offers and deals first', function () {
    $sponsor = Organization::factory()->create([
        'name' => 'Studio Lumière', 'sector' => 'pro', 'activity' => 'Photographe et vidéaste', 'marketplace_listed' => true, 'marketplace_featured_until' => today()->addDays(5),
        'marketplace_slogan' => 'Vos souvenirs en lumière',
    ]);
    Store::factory()->create(['organization_id' => $sponsor->id, 'city' => 'Libreville']);
    CatalogItem::factory()->create(['organization_id' => $sponsor->id, 'name' => 'Séance photo famille', 'price' => 25000, 'duration_minutes' => 60]);
    foreach (['Tresses -20 %', 'Nattes -10 %'] as $i => $title) {
        MarketplaceDeal::create(['organization_id' => $this->organization->id, 'title' => $title, 'price' => 12000, 'old_price' => 15000, 'starts_on' => today(), 'ends_on' => today()->addDays($i + 1)]);
    }
    MarketplaceEvent::create(['organization_id' => $this->organization->id, 'title' => 'Portes ouvertes', 'starts_at' => now()->addDays(2), 'city' => 'Libreville']);

    $items = $this->getJson('/api/public/v1/marketplace/feed?city=Libreville')->assertOk()
        ->assertHeader('Cache-Control')->json('items');

    // Ni annonces ni événements : services sponsorisés, bons plans, puis services.
    expect(collect($items)->pluck('kind')->all())->toBe(['deal', 'sponsored', 'deal', 'offer'])
        ->and($items[1]['business']['name'])->toBe('Studio Lumière')
        ->and($items[1]['title'])->toBe('Séance photo famille')
        ->and($items[1]['price'])->toBe(25000)
        ->and($items[0]['old_price'])->toBe(15000)
        ->and(collect($items)->pluck('business.name'))->not->toContain('Garage Caché');
});

it('counts deal views, skips, opens and saves from the swiper', function () {
    $deal = MarketplaceDeal::create(['organization_id' => $this->organization->id, 'title' => 'Tresses -20 %', 'price' => 12000, 'old_price' => 15000, 'starts_on' => today(), 'ends_on' => today()->addDays(3)]);

    foreach (['view', 'view', 'open', 'save', 'skip'] as $action) {
        $this->postJson("/api/public/v1/marketplace/deals/{$deal->id}/hit", ['action' => $action])->assertOk();
    }
    $this->postJson("/api/public/v1/marketplace/deals/{$deal->id}/hit", ['action' => 'hack'])->assertStatus(422);

    expect($deal->fresh()->only(['views', 'skips', 'opens', 'saves']))->toBe(['views' => 2, 'skips' => 1, 'opens' => 1, 'saves' => 1]);
});
