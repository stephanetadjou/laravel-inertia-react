<?php

namespace App\Console\Commands;

use App\Models\CatalogItem;
use App\Models\MarketplaceDeal;
use App\Models\Organization;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/**
 * ConnectlyX : complète les vitrines vides avec un texte d'exemple par secteur
 * et une image de profil (monogramme). Ne remplace jamais ce qu'une
 * entreprise a saisi. Données de démonstration : jamais en production.
 */
class ConnectlyxDemoVitrines extends Command
{
    protected $signature = 'connectlyx:demo-vitrines';

    protected $description = 'Complète les vitrines ConnectlyX vides (slogan, problème résolu, présentation, image de profil, un bon plan) pour la démo';

    private const TEXTS = [
        'beaute' => ['Votre beauté, notre savoir-faire', 'Fini l’attente au salon : vous réservez votre créneau en ligne et on vous rappelle la veille sur WhatsApp.', 'Coiffure, soins et mise en beauté par une équipe passionnée, dans un cadre où vous vous sentez bien.'],
        'sante' => ['Prendre soin de vous, simplement', 'Obtenir un rendez-vous rapidement et être suivi sans relancer : on s’en occupe pour vous.', 'Des professionnels à l’écoute, des soins adaptés et un suivi personnalisé.'],
        'optique' => ['Voir mieux, vivre mieux', 'Un examen de vue rapide et des lunettes adaptées à votre budget, avec un suivi après l’achat.', 'Examen de vue, montures et verres de qualité, conseils personnalisés.'],
        'sport' => ['Bougez plus, vivez mieux', 'Difficile de rester motivé seul : nos coachs vous suivent et vous rappellent vos séances.', 'Salle équipée, cours collectifs et coaching pour atteindre vos objectifs.'],
        'formation' => ['Apprendre, réussir, avancer', 'Une formation claire, un suivi de vos progrès et des rappels pour ne rien manquer jusqu’à la réussite.', 'Des formateurs expérimentés et un parcours suivi pas à pas.'],
        'location' => ['Le bon véhicule, au bon moment', 'Un véhicule fiable sans immobiliser votre budget, avec ou sans chauffeur, réservé en quelques minutes.', 'Location courte et longue durée, véhicules entretenus, devis rapide sur WhatsApp.'],
        'vehicules' => ['Le bon véhicule, au bon moment', 'Un véhicule fiable sans immobiliser votre budget, avec ou sans chauffeur.', 'Vente et location de véhicules entretenus, devis rapide sur WhatsApp.'],
        'technique' => ['Un travail bien fait, du premier coup', 'Une panne, un entretien ? Un devis clair, un rendez-vous rapide et un rappel au bon moment.', 'Des techniciens qualifiés pour l’entretien, la réparation et l’installation.'],
        'pro' => ['Votre projet entre de bonnes mains', 'Trouver un prestataire fiable qui répond vite et tient ses délais : c’est notre engagement.', 'Une équipe de professionnels qui vous accompagne de la première idée à la livraison.'],
        'immobilier' => ['Trouvez le bien qui vous ressemble', 'Chercher un logement prend du temps : nous sélectionnons pour vous et organisons les visites.', 'Location, vente et gestion de biens, visites organisées sur rendez-vous.'],
        'commerce' => ['La qualité au meilleur prix', 'Trouver les bons produits sans perdre de temps : nos conseillers vous répondent sur WhatsApp.', 'Une sélection de produits de qualité et des conseils personnalisés.'],
    ];

    private const COLORS = [['#2B1A3D', '#5B3A86'], ['#E8590C', '#FF922B'], ['#0B7285', '#15AABF'], ['#2B8A3E', '#51CF66'], ['#862E9C', '#CC5DE8'], ['#1864AB', '#4DABF7']];

    public function handle(): int
    {
        abort_if(app()->isProduction(), 403, 'Commande de démonstration.');
        $count = 0;

        Organization::query()->orderBy('id')->each(function (Organization $o) use (&$count) {
            [$slogan, $problem, $description] = self::TEXTS[$o->sector] ?? self::TEXTS['pro'];
            $o->marketplace_slogan = $o->marketplace_slogan ?: $slogan;
            $o->marketplace_problem = $o->marketplace_problem ?: $problem;
            $o->marketplace_description = $o->marketplace_description ?: $description;

            if (! $o->marketplace_logo) {
                $path = "vitrines/{$o->id}/profil.svg";
                Storage::disk('public')->put($path, $this->monogram($o));
                $o->marketplace_logo = $path;
            }

            $o->save();
            $count++;

            // Un bon plan d'exemple sur la première prestation à prix, s'il n'y en a pas déjà un en cours.
            $item = CatalogItem::where('organization_id', $o->id)->where('active', true)->where('price', '>', 0)->orderBy('id')->first();
            if ($item && ! MarketplaceDeal::active()->where('organization_id', $o->id)->exists()) {
                MarketplaceDeal::create([
                    'organization_id' => $o->id, 'catalog_item_id' => $item->id,
                    'title' => "-20 % sur {$item->name}", 'description' => 'Offre de lancement ConnectlyX, dans la limite des places disponibles.',
                    'price' => (int) round($item->price * 0.8, -2), 'old_price' => (int) $item->price,
                    'starts_on' => today(), 'ends_on' => today()->addDays(7),
                ]);
            }
        });

        $this->info("{$count} vitrines complétées.");

        return self::SUCCESS;
    }

    private function monogram(Organization $o): string
    {
        $letters = collect(preg_split('/\s+/', trim(preg_replace('/\(.*?\)/', '', $o->name))))
            ->filter()->take(2)->map(fn ($w) => mb_strtoupper(mb_substr($w, 0, 1)))->implode('');
        [$a, $b] = self::COLORS[$o->id % count(self::COLORS)];
        $letters = htmlspecialchars($letters, ENT_XML1);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{$a}"/><stop offset="1" stop-color="{$b}"/></linearGradient></defs><rect width="200" height="200" rx="40" fill="url(#g)"/><circle cx="160" cy="40" r="10" fill="#FFD43B"/><text x="100" y="128" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="76" font-weight="700" fill="#fff">{$letters}</text></svg>
SVG;
    }
}
