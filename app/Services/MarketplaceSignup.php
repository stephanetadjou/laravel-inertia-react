<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\CatalogItem;
use App\Models\Organization;
use App\Models\Role;
use App\Models\Store;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/**
 * « Ajouter mon entreprise » sur ConnectlyX : crée l'entreprise dans le SaaS
 * comme l'inscription (rôles, marque, établissement, compte administrateur),
 * sur l'offre Gratuit avec les modules de base (socle + catalogue), puis sa
 * vitrine (slogan, présentation, image, catalogue en photos) publiée d'office.
 */
class MarketplaceSignup
{
    /** Modules de l'offre Gratuit créée depuis la marketplace (le socle est toujours actif). */
    public const MODULES = ['catalogue'];

    /**
     * @param  array<string, mixed>  $data  champs validés par Api\MarketplaceController::store
     */
    public function create(array $data, ?UploadedFile $logo): Organization
    {
        $slug = Organization::uniqueSlug($data['organization_name']);

        $organization = DB::transaction(function () use ($data, $slug) {
            $organization = Organization::create([
                'name' => $data['organization_name'],
                'slug' => $slug,
                'sector' => $data['sector'],
                'usage_mode' => $data['sector'] === 'commerce' ? 'analyse' : 'complete',
                'whatsapp_api_enabled' => false,
                'status' => Organization::STATUS_ACTIVE,
            ]);
            $organization->setModules(self::MODULES);
            $organization->forceFill([
                'plan' => 'gratuit',
                'signup_source' => 'connectlyx',
                'country' => $data['country'],
                'marketplace_listed' => true,
                'marketplace_slogan' => $data['slogan'] ?? null,
                'marketplace_description' => $data['description'] ?? null,
                'marketplace_problem' => $data['problem'] ?? null,
                'marketplace_website' => $data['website'] ?? null,
            ])->save();

            Role::seedDefaultsFor($organization);
            $brand = Brand::create(['organization_id' => $organization->id, 'name' => $data['organization_name']]);
            $store = Store::create([
                'organization_id' => $organization->id,
                'brand_id' => $brand->id,
                'name' => $data['organization_name'],
                'city' => $data['city'],
                'booking_phone' => $data['whatsapp'],
            ]);

            User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'organization_id' => $organization->id,
                'role_id' => $organization->roles()->where('name', 'Super administrateur')->value('id'),
            ]);

            foreach ($data['items'] ?? [] as $row) {
                $item = CatalogItem::create([
                    'organization_id' => $organization->id,
                    'type' => $row['type'],
                    'name' => $row['name'],
                    'price' => $row['price'] ?? null,
                    'duration_minutes' => $row['type'] === CatalogItem::TYPE_SERVICE ? ($row['duration_minutes'] ?? null) : null,
                    'active' => true,
                    'bookable_online' => $row['type'] === CatalogItem::TYPE_SERVICE,
                ]);
                $item->stores()->sync([$store->id]);
                if (($row['image'] ?? null) instanceof UploadedFile) {
                    $item->forceFill(['image_path' => $row['image']->store("vitrines/{$organization->id}/catalogue", 'public')])->save();
                }
            }

            return $organization;
        });

        if ($logo) {
            $organization->forceFill(['marketplace_logo' => $logo->store("vitrines/{$organization->id}", 'public')])->save();
        }

        return $organization;
    }
}
