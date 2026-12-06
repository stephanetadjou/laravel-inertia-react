<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\CatalogItem;
use App\Models\Organization;
use App\Models\Role;
use App\Models\Store;
use App\Models\User;
use App\Modules\CarteDigitale\Services\DigitalCards;
use App\Support\SectorPresets;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * « Ajouter mon entreprise » sur ConnectlyX : crée l'entreprise dans le SaaS
 * comme l'inscription (rôles, marque, établissement, compte administrateur),
 * sur l'offre Gratuit avec les modules de base (socle + catalogue), puis sa
 * vitrine (slogan, présentation, image, catalogue en photos) publiée d'office.
 */
class MarketplaceSignup
{
    /** Modules de l'offre Gratuit créée depuis la marketplace (le socle est toujours actif). */
    // Réservation en ligne et formules (séance, mois, année) prêtes dès la création.
    public const MODULES = ['catalogue', 'rdv', 'abonnements'];

    /** Toujours actifs pour une vitrine Belyah : le catalogue et la prise de rendez-vous. */
    public const BASE_MODULES = ['catalogue', 'rdv'];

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
                'activity' => $data['activity'] ?? null,
                'usage_mode' => $data['sector'] === 'commerce' ? 'analyse' : 'complete',
                'whatsapp_api_enabled' => false,
                'status' => Organization::STATUS_ACTIVE,
            ]);
            // Belyah : les modules propres au secteur choisi (préréglage), sinon le socle de la vitrine.
            $organization->setModules(SectorPresets::has($data['sector']) ? array_values(array_unique([...SectorPresets::PRESETS[$data['sector']]['modules'], ...self::BASE_MODULES])) : self::MODULES);
            $organization->forceFill([
                'plan' => 'gratuit',
                'signup_source' => 'connectlyx',
                'brand' => 'belyah',
                'country' => $data['country'],
                'marketplace_listed' => true,
                // Réservations « à confirmer » par le gérant (Paramètres › Réservation en ligne).
                'booking_settings' => ['enabled' => true],
                'marketplace_slogan' => $data['slogan'] ?? null,
                'marketplace_color' => $data['color'] ?? null,
                'marketplace_description' => $data['description'] ?? null,
                'marketplace_problem' => $data['problem'] ?? null,
                'marketplace_website' => $data['website'] ?? null,
            ])->save();
            $organization->applyBelyahDefaults();

            Role::seedDefaultsFor($organization);
            $brand = Brand::create(['organization_id' => $organization->id, 'name' => $data['organization_name']]);
            $store = Store::create([
                'organization_id' => $organization->id,
                'brand_id' => $brand->id,
                'name' => $data['organization_name'],
                'city' => $data['city'],
                'booking_phone' => $data['whatsapp'],
                // Horaires courants au Gabon (lundi-samedi 9 h-18 h), modifiables dans Gérer.
                'booking_hours' => Store::DEFAULT_BOOKING_HOURS,
            ]);

            $owner = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'organization_id' => $organization->id,
                'role_id' => $organization->roles()->where('name', 'Super administrateur')->value('id'),
            ]);

            // Carte digitale offerte (1re carte, mention « Créé avec ClientlyX ») : le lien court
            // et le QR code de la vitrine l'ouvrent.
            DigitalCards::createFromDraft($organization, $owner->id, [
                'nom' => $data['name'], 'entreprise' => $data['organization_name'], 'whatsapp' => $data['whatsapp'], 'email' => $data['email'] ?? null,
            ]);

            foreach ($data['items'] ?? [] as $row) {
                $item = CatalogItem::create([
                    'organization_id' => $organization->id,
                    'type' => $row['type'],
                    'name' => $row['name'],
                    'price' => $row['price'] ?? null,
                    'duration_minutes' => $row['type'] === CatalogItem::TYPE_SERVICE ? ($row['duration_minutes'] ?? 60) : null,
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

    /** Email de bienvenue (après la réponse) : lien de la vitrine, connexion, premiers pas. */
    public function welcome(Organization $organization, string $email, string $name): void
    {
        $vitrine = rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug;
        $lines = [
            "Bonjour {$name},",
            '',
            "Bienvenue sur ConnectlyX ! L'annonce de {$organization->name} est en ligne :",
            $vitrine,
            '',
            'Votre espace ClientlyX (offre Gratuit) est prêt : '.route('login'),
            'Votre offre Gratuit comprend aussi 1 carte de visite digitale, à créer depuis votre espace (Cartes digitales).',
            '',
            'Pour être trouvé plus souvent :',
            '1. Ajoutez une photo à chaque prestation (Ma page en ligne › Photos).',
            '2. Publiez un bon plan du jour pour remplir vos heures creuses.',
            '3. Partagez le lien de votre vitrine dans votre statut WhatsApp et imprimez votre affiche QR.',
            '',
            "L'équipe ClientlyX, Mercure Solutions",
        ];

        dispatch(function () use ($email, $lines, $organization) {
            try {
                Mail::raw(implode("\n", $lines), fn ($m) => $m->to($email)->subject("Bienvenue sur ConnectlyX, {$organization->name} est en ligne"));
            } catch (\Throwable $e) {
                Log::warning('Email de bienvenue ConnectlyX non envoyé', ['organization_id' => $organization->id, 'error' => $e->getMessage()]);
            }
        })->afterResponse();
    }
}
