<?php

namespace App\Console\Commands;

use App\Models\CatalogItem;
use App\Models\Category;
use App\Models\MarketplaceDeal;
use App\Models\MarketplaceEvent;
use App\Models\MarketplaceTip;
use App\Models\Organization;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Complète la vitrine de démonstration « Salon Kalia Beauté » (créée par
 * demo:nentix-secteurs) pour montrer un mini-site complet : présentation,
 * prestations par catégorie avec photos, bons plans, événement, conseils
 * signés par le salon. Données fictives, rejouable, jamais en production.
 */
class SeedKaliaShowcase extends Command
{
    protected $signature = 'demo:kalia-vitrine {--force : Autoriser l\'exécution en production}';

    protected $description = 'Complète la vitrine de démo Salon Kalia Beauté (données fictives)';

    /** catégorie => [[nom, prix, durée, [icône, couleur, couleur]]] : une illustration générée par prestation. */
    private const SERVICES = [
        'Coiffure' => [
            ['Coupe femme', 8000, 45, ['✂️', '#C2187A', '#F06292']],
            ['Brushing', 6000, 40, ['💨', '#8E24AA', '#CE93D8']],
            ['Soin profond cheveux crépus', 10000, 60, ['🌿', '#2E7D32', '#A5D6A7']],
            ['Coloration', 18000, 120, ['🎨', '#E65100', '#FFB74D']],
        ],
        'Tresses et nattes' => [
            ['Tresses', 15000, 180, ['👩🏾‍🦱', '#6D4C41', '#D7A86E']],
            ['Nattes collées', 8000, 90, ['〰️', '#4E342E', '#BCAAA4']],
            ['Knotless braids', 25000, 300, ['✨', '#AD1457', '#F8BBD0']],
        ],
        'Ongles' => [
            ['Manucure', 6000, 40, ['💅🏾', '#D81B60', '#F48FB1']],
            ['Pose de vernis semi-permanent', 10000, 60, ['💖', '#C62828', '#EF9A9A']],
            ['Pédicure', 8000, 50, ['🦶🏾', '#00838F', '#80DEEA']],
        ],
        'Soins du visage' => [
            ['Soin visage', 12000, 60, ['🧖🏾‍♀️', '#16807A', '#8FD3C8']],
            ['Soin éclat peaux noires', 18000, 75, ['🌟', '#B8860B', '#F3D58A']],
            ['Maquillage jour', 10000, 45, ['💄', '#880E4F', '#F06292']],
        ],
    ];

    public function handle(): int
    {
        if (app()->isProduction() && ! $this->option('force')) {
            $this->error('Données fictives : refusé en production (--force pour passer outre).');

            return self::FAILURE;
        }

        $org = Organization::where('slug', 'demo-nentix-beaute')->first();
        if (! $org) {
            $this->error('Salon Kalia Beauté introuvable : lancez d\'abord php artisan demo:nentix-secteurs.');

            return self::FAILURE;
        }

        $org->forceFill([
            'country' => 'GA',
            'marketplace_listed' => true,
            'marketplace_slogan' => 'Votre beauté, notre savoir-faire',
            'marketplace_description' => "Depuis 2019, le Salon Kalia Beauté accueille ses clientes au cœur de Louis, à Libreville. Notre équipe de 5 coiffeuses et esthéticiennes est spécialisée dans les cheveux crépus et bouclés, les tresses et les soins adaptés aux peaux noires.\n\nNous travaillons avec des produits doux, sans sulfates, et prenons le temps de vous conseiller pour une routine simple à tenir à la maison.\n\nQuartier : Louis — en face de la pharmacie du Bord de mer, parking facile.",
            'marketplace_problem' => 'Fini l’attente au salon : vous réservez votre créneau en ligne et on vous rappelle la veille sur WhatsApp.',
        ])->save();

        $store = $org->stores()->orderBy('id')->first();
        $store?->forceFill(['city' => 'Libreville', 'latitude' => 0.4114, 'longitude' => 9.4386])->save();

        // Illustration générée (SVG) : dégradé, icône et nom de la prestation, différente pour chacune.
        $draw = function (string $name, array $art): string {
            [$icon, $from, $to] = $art;
            $label = htmlspecialchars($name, ENT_XML1);
            $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{$from}"/><stop offset="1" stop-color="{$to}"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <circle cx="660" cy="110" r="190" fill="#fff" opacity=".12"/><circle cx="120" cy="540" r="150" fill="#fff" opacity=".10"/>
  <text x="400" y="300" font-size="190" text-anchor="middle" dominant-baseline="middle">{$icon}</text>
  <text x="400" y="510" font-family="Outfit, Arial, sans-serif" font-size="44" font-weight="700" fill="#fff" text-anchor="middle">{$label}</text>
</svg>
SVG;
            $path = 'vitrines/demo-kalia/'.Str::slug($name).'.svg';
            Storage::disk('public')->put($path, $svg);

            return $path;
        };

        $keep = [];
        foreach (self::SERVICES as $categoryName => $items) {
            $category = Category::firstOrCreate(['organization_id' => $org->id, 'name' => $categoryName]);
            foreach ($items as [$name, $price, $minutes, $photo]) {
                $item = CatalogItem::updateOrCreate(
                    ['organization_id' => $org->id, 'name' => $name],
                    ['type' => CatalogItem::TYPE_SERVICE, 'category_id' => $category->id, 'price' => $price, 'duration_minutes' => $minutes,
                        'active' => true, 'bookable_online' => true, 'image_path' => $draw($name, $photo)],
                );
                $store && $item->stores()->syncWithoutDetaching([$store->id]);
                $keep[$name] = $item;
            }
        }

        MarketplaceDeal::where('organization_id', $org->id)->delete();
        MarketplaceDeal::create(['organization_id' => $org->id, 'catalog_item_id' => $keep['Tresses']->id, 'title' => 'Tresses -20 % en semaine',
            'description' => 'Du lundi au jeudi, vos tresses à prix doux. Mèches non comprises.', 'price' => 12000, 'old_price' => 15000,
            'starts_on' => today(), 'ends_on' => today()->addDays(30)]);
        MarketplaceDeal::create(['organization_id' => $org->id, 'catalog_item_id' => $keep['Soin éclat peaux noires']->id, 'title' => 'Soin éclat + manucure',
            'description' => 'Le duo pour être rayonnante avant les fêtes.', 'price' => 20000, 'old_price' => 24000,
            'starts_on' => today(), 'ends_on' => today()->addDays(20)]);

        MarketplaceEvent::where('organization_id', $org->id)->delete();
        MarketplaceEvent::create(['organization_id' => $org->id, 'title' => 'Atelier : entretenir ses cheveux crépus',
            'description' => 'Deux heures pour apprendre la routine lavage, hydratation et coiffage protecteur. Petit groupe, échantillons offerts.',
            'starts_at' => now()->next('Saturday')->setTime(10, 0), 'venue' => 'Salon Kalia Beauté', 'city' => 'Libreville', 'price' => 5000, 'capacity' => 12]);

        $tips = [
            ['kalia-routine-cheveux-crepus-5-minutes', 'coiffure', 'entretien', 'Ma routine cheveux crépus en 5 minutes par jour',
                'Hydrater, sceller, protéger : la méthode que nous donnons à toutes nos clientes pour garder des cheveux souples entre deux rendez-vous.',
                [['Vaporisez de l’eau', 'Le matin, humidifiez légèrement les longueurs avec un vaporisateur d’eau ou d’eau de rose.'],
                    ['Scellez avec une huile', 'Quelques gouttes d’huile de coco ou de ricin sur les pointes pour garder l’hydratation.'],
                    ['Protégez la nuit', 'Foulard ou bonnet en satin : c’est le geste qui évite le plus la casse.']]],
            ['kalia-faire-durer-ses-tresses', 'tresses', 'entretien', 'Faire durer ses tresses 6 semaines sans abîmer ses cheveux',
                'De bonnes tresses se gardent 4 à 6 semaines. Au-delà, vos cheveux s’emmêlent à la racine : voici comment en profiter sans risque.',
                [['Nettoyez le cuir chevelu', 'Une fois par semaine, un coton imbibé de lotion douce entre les tresses.'],
                    ['Hydratez les racines', 'Un spray léger sans huile lourde, pour ne pas laisser de dépôts.'],
                    ['Retirez-les à temps', 'Après 6 semaines, prenez rendez-vous : le démêlage sera plus doux et plus rapide.']]],
            ['kalia-ongles-solides-saison-seche', 'ongles', 'entretien', 'Des ongles solides même en saison sèche',
                'Ongles cassants, cuticules sèches ? Trois habitudes simples font la différence en quelques semaines.',
                [['Huile pour cuticules', 'Un massage chaque soir pour nourrir la base de l’ongle.'],
                    ['Gants pour la vaisselle', 'L’eau chaude et le savon sont les premiers ennemis des ongles.'],
                    ['Une pause entre deux poses', 'Laissez respirer vos ongles une semaine par mois.']]],
        ];
        foreach ($tips as [$slug, $trade, $theme, $title, $summary, $steps]) {
            MarketplaceTip::updateOrCreate(['slug' => $slug], [
                'organization_id' => $org->id, 'univers' => 'eclat', 'trade' => $trade, 'theme' => $theme, 'title' => $title, 'summary' => $summary,
                'steps' => array_map(fn ($s) => ['title' => $s[0], 'text' => $s[1]], $steps), 'reading_minutes' => 3,
                'status' => MarketplaceTip::STATUS_PUBLISHED, 'published_at' => now(),
            ]);
        }

        $this->info('Vitrine Salon Kalia Beauté complétée : '.count($keep).' prestations, 2 bons plans, 1 événement, '.count($tips).' conseils.');

        return self::SUCCESS;
    }
}
