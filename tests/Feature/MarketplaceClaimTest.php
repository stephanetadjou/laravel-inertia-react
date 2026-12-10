<?php

use App\Models\MarketplaceAccount;
use App\Models\MarketplaceClaim;
use App\Models\Organization;
use App\Models\User;
use App\Support\BelyahTags;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $csv = tempnam(sys_get_temp_dir(), 'pros');
    file_put_contents($csv, "nom;categorie;adresse;telephone_e164;cible_belyah;fermeture\n"
        ."Salon Awa;Institut de beauté;Louis, Libreville;+24177112233;oui;19:00\n"
        ."Salon Site;Institut de beauté;Glass;+24177445566;non;19:00\n");
    $this->artisan('belyah:vitrines-a-revendiquer', ['file' => $csv])->assertSuccessful();
    $this->salon = Organization::where('name', 'Salon Awa')->firstOrFail();
});

it('creates unclaimed showcases without booking, prices or the Belyah relay', function () {
    expect(Organization::where('name', 'Salon Site')->exists())->toBeFalse()
        ->and($this->salon->claim_status)->toBe('unclaimed');

    $this->getJson("/api/public/v1/marketplace/businesses/{$this->salon->slug}")->assertOk()
        ->assertJsonPath('booking', null)
        ->assertJsonPath('assistant_number', null)
        ->assertJsonPath('claim.pending', false)
        ->assertJsonPath('services.0.price', null);
});

it('lets the pro claim the showcase and the team hand it over', function () {
    $url = "/api/public/v1/marketplace/businesses/{$this->salon->slug}/claim";
    $this->postJson($url, ['name' => 'Awa', 'phone' => '077112233', 'role' => 'owner'])->assertJsonValidationErrors('certify');
    $this->postJson($url, ['certify' => true, 'name' => 'Awa', 'phone' => '077112233', 'role' => 'owner'])->assertCreated();
    $this->getJson("/api/public/v1/marketplace/businesses/{$this->salon->slug}")->assertJsonPath('claim.pending', true);

    $admin = User::factory()->create();
    $admin->forceFill(['is_platform_admin' => true])->save();
    $this->actingAs($admin)->get('/admin/claims')->assertOk();
    $claim = MarketplaceClaim::firstOrFail();
    $this->actingAs($admin)->put("/admin/claims/{$claim->id}", ['decision' => 'approve'])->assertRedirect();

    expect($this->salon->fresh()->claim_status)->toBeNull()
        ->and(MarketplaceAccount::where('phone', '24177112233')->first()->organizations()->pluck('organizations.id')->all())->toBe([$this->salon->id]);
    $this->postJson($url, ['certify' => true, 'name' => 'X', 'phone' => '077000000', 'role' => 'owner'])->assertStatus(409);
});

it('guesses categories and exposes them as directory filters', function () {
    expect(BelyahTags::guess('KAUSA BARBER & SHOP Barbier Coupe homme'))->toContain('homme', 'coupe-homme', 'barbe')->not->toContain('femme')
        ->and(BelyahTags::guess('Salon Awa Tresses'))->toContain('femme', 'coiffure-africaine')
        ->and($this->salon->marketplace_tags)->toContain('femme');

    $this->getJson('/api/public/v1/marketplace/businesses')->assertOk()
        ->assertJsonPath('businesses.0.tags', $this->salon->marketplace_tags)
        ->assertJsonFragment(['value' => 'femme', 'count' => 1, 'group' => 'pour']);
});
