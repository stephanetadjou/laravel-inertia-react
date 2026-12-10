<?php

use App\Models\Brand;
use App\Models\CatalogItem;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\Purchase;
use App\Models\StaffMember;
use App\Models\Store;
use App\Models\User;
use App\Modules\Stock\Models\StockItem;
use App\Services\NotificationService;
use Inertia\Testing\AssertableInertia as Assert;

/* Écran de caisse en tuiles : catalogue en photos, ticket, employée par ligne. */

beforeEach(function () {
    $this->organization = Organization::factory()->create(['sector' => 'beaute', 'whatsapp_api_enabled' => false, 'plan' => 'equipe', 'status' => 'active']);
    $this->organization->setModules(['rdv', 'catalogue', 'caisse']);
    $this->organization->save();
    $brand = Brand::factory()->create(['organization_id' => $this->organization->id]);
    $this->store = Store::factory()->create(['organization_id' => $this->organization->id, 'brand_id' => $brand->id]);
    $this->admin = User::factory()->create(['organization_id' => $this->organization->id, 'role_id' => defaultRole($this->organization, 'Super administrateur')->id]);
    $this->braids = CatalogItem::create(['organization_id' => $this->organization->id, 'type' => 'service', 'name' => 'Knotless braids', 'price' => 25000, 'duration_minutes' => 300, 'active' => true]);
    $this->oil = CatalogItem::create(['organization_id' => $this->organization->id, 'type' => 'product', 'name' => 'Huile de ricin', 'price' => 4000, 'active' => true]);
    $this->grace = StaffMember::create(['organization_id' => $this->organization->id, 'store_id' => $this->store->id, 'name' => 'Grâce', 'active' => true]);
    $this->ines = StaffMember::create(['organization_id' => $this->organization->id, 'store_id' => $this->store->id, 'name' => 'Inès', 'active' => true]);
});

it('shows the catalogue tiles and the staff', function () {
    $this->actingAs($this->admin)->get('/cash/pos')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Cash/Pos')->has('items', 2)->has('staff', 2)->where('store', $this->store->id));
});

it('records a ticket with one employee per line', function () {
    $customer = Customer::factory()->create(['organization_id' => $this->organization->id]);

    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id,
        'customer_mode' => 'existing',
        'customer_id' => $customer->id,
        'payment_method' => 'airtel_money',
        'lines' => [
            ['catalog_item_id' => $this->braids->id, 'quantity' => 1, 'unit_price' => 25000, 'discount' => 0, 'staff_member_id' => $this->grace->id],
            ['catalog_item_id' => $this->oil->id, 'quantity' => 2, 'unit_price' => 4000, 'discount' => 1000, 'staff_member_id' => $this->ines->id],
        ],
    ])->assertRedirect('/cash/pos?store='.$this->store->id)->assertSessionHas('success');

    $purchase = Purchase::with('items')->sole();
    expect((int) $purchase->amount)->toBe(32000)
        ->and($purchase->payment_method)->toBe('airtel_money')
        ->and($purchase->staff_member_id)->toBe($this->grace->id)
        ->and($purchase->contact?->customer_id)->toBe($customer->id)
        ->and($purchase->items->pluck('staff_member_id')->all())->toBe([$this->grace->id, $this->ines->id]);

    $this->actingAs($this->admin)->get('/cash/pos')->assertInertia(fn (Assert $page) => $page
        ->where('today.total', 32000)->where('today.by_staff.0.name', 'Grâce')->where('today.by_staff.0.total', 25000));
});

it('records an anonymous counter sale and refuses foreign staff', function () {
    $other = StaffMember::create(['organization_id' => Organization::factory()->create()->id, 'store_id' => $this->store->id, 'name' => 'Ailleurs', 'active' => true]);

    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'customer_mode' => 'anonymous', 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => 1, 'unit_price' => 4000, 'staff_member_id' => $other->id]],
    ])->assertSessionHasErrors('lines.0.staff_member_id');

    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'customer_mode' => 'anonymous', 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => 1, 'unit_price' => 4000]],
    ])->assertSessionHas('success');

    expect(Purchase::sole()->contact_id)->toBeNull();
});

it('creates the customer card when she does not exist yet', function () {
    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'customer_mode' => 'new', 'name' => 'Awa Mba', 'phone' => '077 12 34 56', 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => 1, 'unit_price' => 4000, 'staff_member_id' => $this->ines->id]],
    ])->assertSessionHas('success');

    $customer = Customer::where('organization_id', $this->organization->id)->sole();
    expect($customer->name)->toBe('Awa Mba')->and($customer->phone_e164)->toEndWith('77123456')
        ->and(Purchase::sole()->contact->customer_id)->toBe($customer->id);
});

it('asks who the customer is', function () {
    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => 1, 'unit_price' => 4000]],
    ])->assertSessionHasErrors('customer_mode');
});

it('lowers the stock of a product sold at the till and raises the bell alert under the threshold', function () {
    $this->organization->setModules(['rdv', 'catalogue', 'caisse', 'stock']);
    $this->organization->save();
    $stock = StockItem::create(['organization_id' => $this->organization->id, 'catalog_item_id' => $this->oil->id, 'quantity' => 4, 'min_quantity' => 2]);

    $sell = fn (int $qty) => $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'customer_mode' => 'anonymous', 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => $qty, 'unit_price' => 4000, 'discount' => 0]],
    ])->assertSessionHas('success');

    $sell(2);
    expect($stock->fresh()->quantity)->toBe(2)->and($stock->fresh()->level())->toBe('low');
    $alert = collect(app(NotificationService::class)->forUser($this->admin)['items'])->firstWhere('key', 'stock_alerts');
    expect($alert['tone'])->toBe('warn')->and($alert['title'])->toContain('bientôt en rupture');

    $sell(2);
    $alert = collect(app(NotificationService::class)->forUser($this->admin)['items'])->firstWhere('key', 'stock_alerts');
    expect($stock->fresh()->quantity)->toBe(0)->and($alert['tone'])->toBe('bad')->and($alert['title'])->toContain('rupture de stock');
});

it('tracks a product automatically on its first sale', function () {
    $this->organization->setModules(['rdv', 'catalogue', 'caisse', 'stock']);
    $this->organization->save();

    $this->actingAs($this->admin)->post('/cash/pos', [
        'store_id' => $this->store->id, 'customer_mode' => 'anonymous', 'payment_method' => 'cash',
        'lines' => [['catalog_item_id' => $this->oil->id, 'quantity' => 1, 'unit_price' => 4000, 'discount' => 0], ['catalog_item_id' => $this->braids->id, 'quantity' => 1, 'unit_price' => 25000, 'discount' => 0]],
    ])->assertSessionHas('success');

    expect(StockItem::pluck('catalog_item_id')->all())->toBe([$this->oil->id]);
});
