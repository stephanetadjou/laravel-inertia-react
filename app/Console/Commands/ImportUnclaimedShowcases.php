<?php

namespace App\Console\Commands;

use App\Models\CatalogItem;
use App\Models\Organization;
use App\Models\Store;
use App\Models\User;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Services\MarketplaceClaims;
use App\Services\MarketplaceSignup;
use App\Services\PhoneNormalizer;
use App\Support\BelyahTags;
use App\Support\LibrevilleQuartiers;
use App\Support\StockPhotos;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Crée des vitrines « à revendiquer » à partir d'une liste de pros relevée à la main
 * (CSV « ; » : nom, catégorie, adresse, téléphone, cible_belyah…). Seules les
 * informations publiques de base sont reprises (nom, métier, adresse, téléphone,
 * heure de fermeture) ; ni photo ni avis de Google : une illustration Belyah par
 * prestation type. Pas de réservation tant que le pro n'a pas revendiqué sa vitrine.
 * Rejouable : une vitrine déjà créée pour un même numéro est ignorée.
 */
class ImportUnclaimedShowcases extends Command
{
    protected $signature = 'belyah:vitrines-a-revendiquer {file? : Chemin du CSV} {--city=Libreville} {--photos : Remettre les photos du métier sur toutes les vitrines à revendiquer} {--tags : Redéduire les catégories des vitrines à revendiquer} {--places : Remettre adresse et quartier depuis le fichier}';

    protected $description = 'Crée les vitrines « à revendiquer » des pros d\'une liste (CSV)';

    /** Catégorie lue => [secteur, métier Belyah, prestations types [nom, durée, [icône, couleur, couleur]]]. */
    private const TRADES = [
        'manucure' => ['beaute', 'Manucure et pédicure', [
            ['Manucure', 45, ['💅🏾', '#D81B60', '#F48FB1']],
            ['Pédicure', 50, ['🦶🏾', '#00838F', '#80DEEA']],
            ['Pose de vernis semi-permanent', 60, ['💖', '#C62828', '#EF9A9A']],
        ]],
        'massage' => ['sante', 'Spa et massages', [
            ['Massage relaxant', 60, ['🌿', '#2E7D32', '#A5D6A7']],
            ['Soin du corps', 60, ['🧴', '#16807A', '#8FD3C8']],
            ['Soin du visage', 60, ['🧖🏾‍♀️', '#6D4C41', '#D7A86E']],
        ]],
        'photo' => ['pro', 'Studio photo', [
            ['Shooting portrait en studio', 60, ['📸', '#263238', '#90A4AE']],
            ['Photos de mariage et d’événements', 240, ['💍', '#4A148C', '#CE93D8']],
            ['Shooting professionnel (CV, marque)', 60, ['💼', '#0D47A1', '#64B5F6']],
        ]],
        'sport' => ['sport', 'Salle de sport', [
            ['Séance à l’unité', 90, ['🏋🏾', '#0D47A1', '#64B5F6']],
            ['Abonnement mensuel', 60, ['📅', '#1B5E20', '#81C784']],
            ['Coaching personnel', 60, ['📣', '#E65100', '#FFB74D']],
        ]],
        'barbier' => ['beaute', 'Barbier', [
            ['Coupe homme', 30, ['✂️', '#263238', '#90A4AE']],
            ['Dégradé', 40, ['💈', '#37474F', '#B0BEC5']],
            ['Taille de barbe', 20, ['🧔🏾', '#4E342E', '#BCAAA4']],
        ]],
        'coiffure' => ['beaute', 'Salon de coiffure', [
            ['Coupe et coiffage', 45, ['✂️', '#8E24AA', '#CE93D8']],
            ['Tresses', 180, ['👩🏾‍🦱', '#6D4C41', '#D7A86E']],
            ['Soin et brushing', 60, ['💨', '#AD1457', '#F8BBD0']],
        ]],
        'beaute' => ['beaute', 'Institut de beauté', [
            ['Soin du visage', 60, ['🧖🏾‍♀️', '#16807A', '#8FD3C8']],
            ['Manucure et pédicure', 60, ['💅🏾', '#D81B60', '#F48FB1']],
            ['Coiffure', 60, ['✂️', '#8E24AA', '#CE93D8']],
        ]],
    ];

    public function handle(MarketplaceSignup $signup): int
    {
        if ($this->option('places')) {
            foreach ($this->rows((string) $this->argument('file')) as $row) {
                $phone = PhoneNormalizer::normalize((string) ($row['telephone_e164'] ?? ''));
                $store = $phone ? Store::where('booking_phone', $phone)->first() : null;
                if ($store && Organization::whereKey($store->organization_id)->where('claim_status', MarketplaceClaims::UNCLAIMED)->exists()) {
                    $store->forceFill($this->place($row['adresse'] ?? ''))->save();
                    $this->line($row['nom'].' : '.($store->district ?? '—'));
                }
            }

            return self::SUCCESS;
        }
        if ($this->option('tags')) {
            $orgs = Organization::where('claim_status', MarketplaceClaims::UNCLAIMED)->get();
            foreach ($orgs as $o) {
                $text = $o->name.' '.$o->activity.' '.CatalogItem::where('organization_id', $o->id)->pluck('name')->implode(' ');
                $o->forceFill(['marketplace_tags' => BelyahTags::guess($text, in_array($o->sector, ['sport', 'pro'], true) ? 'mixte' : 'femme')])->save();
                $this->line($o->name.' : '.implode(', ', $o->marketplace_tags));
            }

            return self::SUCCESS;
        }
        if ($this->option('photos')) {
            $orgs = Organization::where('claim_status', MarketplaceClaims::UNCLAIMED)->get();
            $orgs->each(fn (Organization $o) => StockPhotos::apply($o));
            $this->info("Photos mises sur {$orgs->count()} vitrine(s) à revendiquer.");

            return self::SUCCESS;
        }
        $file = (string) $this->argument('file');
        if (! is_readable($file)) {
            $this->error("Fichier introuvable : {$file}");

            return self::FAILURE;
        }

        $lines = array_values(array_filter(array_map('trim', file($file)), fn ($l) => $l !== ''));
        $head = str_getcsv(ltrim(array_shift($lines), "\u{FEFF}"), ';');
        $created = $skipped = 0;

        foreach ($lines as $line) {
            $row = array_combine($head, array_pad(str_getcsv($line, ';'), count($head), ''));
            $phone = PhoneNormalizer::normalize($row['telephone_e164'] ?? '');
            if (($row['cible_belyah'] ?? 'oui') !== 'oui' || ! $phone) {
                $skipped++;

                continue;
            }
            if (Store::where('booking_phone', $phone)->exists()) {
                $this->line("Déjà créée : {$row['nom']}");
                $skipped++;

                continue;
            }

            [$sector, $activity, $services] = self::TRADES[$this->trade(($row['categorie'] ?? '').' '.($row['nom'] ?? ''))];
            $organization = $signup->create([
                'organization_name' => $row['nom'],
                'sector' => $sector,
                'activity' => $activity,
                'country' => 'GA',
                'city' => $this->option('city'),
                'whatsapp' => $phone,
                'description' => trim("{$row['nom']} : ".mb_strtolower($row['categorie'])." à {$this->option('city')}.\n\nAdresse : {$row['adresse']}"
                    ."\n\nFiche créée par Belyah à partir d'informations publiques. Vous êtes ce professionnel ? Revendiquez-la pour la compléter."),
                // Compte logiciel en attente : le pro y accède une fois la vitrine revendiquée.
                'name' => $row['nom'],
                'email' => 'revendiquer.'.$phone.'.'.Str::lower(Str::random(6)).User::PLACEHOLDER_EMAIL_DOMAIN,
                'password' => Str::random(40),
                'items' => array_map(fn ($s) => ['type' => CatalogItem::TYPE_SERVICE, 'name' => $s[0], 'price' => 0, 'duration_minutes' => $s[1]], $services),
            ], null);

            // Pas de carte de visite au nom d'un pro qui n'a encore rien demandé.
            DigitalCard::where('organization_id', $organization->id)->delete();
            $organization->forceFill([
                'claim_status' => MarketplaceClaims::UNCLAIMED, 'marketplace_universe' => null,
                'marketplace_tags' => BelyahTags::guess($row['nom'].' '.$row['categorie'].' '.$activity.' '.implode(' ', array_column($services, 0)), in_array($sector, ['sport', 'pro'], true) ? 'mixte' : 'femme'),
            ])->save();

            $store = $organization->stores()->first();
            $store?->forceFill(['booking_hours' => $this->hours($row['fermeture'] ?? null)] + $this->place($row['adresse'] ?? ''))->save();

            // Photos professionnelles du métier ; illustration dessinée seulement si la banque n'en a pas.
            foreach ($services as [$name, , $art]) {
                CatalogItem::where('organization_id', $organization->id)->where('name', $name)
                    ->update(['image_path' => $this->draw($organization, $name, $art)]);
            }
            StockPhotos::apply($organization);

            $this->info("Créée : {$organization->name} ({$organization->slug})");
            $created++;
        }

        $this->info("{$created} vitrine(s) à revendiquer créée(s), {$skipped} ignorée(s).");

        return self::SUCCESS;
    }

    private function trade(string $category): string
    {
        $c = Str::lower(Str::ascii($category));

        return match (true) {
            str_contains($c, 'photo'), str_contains($c, 'studio') && ! str_contains($c, 'beaut'), str_contains($c, 'film'), str_contains($c, 'video'), str_contains($c, 'picture') => 'photo',
            str_contains($c, 'gym'), str_contains($c, 'fitness'), str_contains($c, 'sport'), str_contains($c, 'pilates'), str_contains($c, 'piscine'), str_contains($c, 'boxing') => 'sport',
            str_contains($c, 'barb'), str_contains($c, 'masculin'), str_contains($c, 'homme'), str_contains($c, "men's") => 'barbier',
            str_contains($c, 'coiffure'), str_contains($c, 'hair') => 'coiffure',
            str_contains($c, 'manucure') => 'manucure',
            str_contains($c, 'massage'), str_contains($c, 'spa') => 'massage',
            default => 'beaute',
        };
    }

    /** Lundi-samedi 9 h jusqu'à l'heure de fermeture relevée (18 h sinon) ; le pro corrige après revendication. */
    private function hours(?string $close): array
    {
        $close = preg_match('/^\d{1,2}:\d{2}$/', (string) $close) ? str_pad($close, 5, '0', STR_PAD_LEFT) : '18:00';
        $open = $close === '24:00' ? '00:00' : '09:00';
        $close = $close === '24:00' ? '23:59' : $close;

        return collect(range(1, 7))->mapWithKeys(fn ($d) => [$d => $d === 7 && $open !== '00:00' ? null : ['open' => $open, 'close' => $close]])->all();
    }

    /** Coordonnées écrites dans l'adresse (« 0.43, 9.42 »), sinon rien. */
    /** Adresse, quartier reconnu et position (exacte si l'adresse a des coordonnées, sinon le centre du quartier). */
    private function place(string $address): array
    {
        $q = LibrevilleQuartiers::find($address);
        $clean = trim(preg_replace('/\s*,?\s*Libreville\s*$/iu', '', $address));

        $base = array_filter([
            'address' => $clean !== '' && ! preg_match('/^\d+$/', $clean) ? $clean : null,
            'district' => $q[0] ?? null,
            'latitude' => $q[1] ?? null,
            'longitude' => $q[2] ?? null,
        ], fn ($v) => $v !== null);

        // Des coordonnées exactes dans l'adresse l'emportent sur le centre du quartier.
        return $this->point($address) + $base;
    }

    private function point(string $address): array
    {
        return preg_match('/(-?\d+\.\d{3,})\s*,\s*(-?\d+\.\d{3,})/', $address, $m) ? ['latitude' => (float) $m[1], 'longitude' => (float) $m[2]] : [];
    }

    private function draw(Organization $organization, string $name, array $art): string
    {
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
        $path = "vitrines/{$organization->id}/catalogue/".Str::slug($name).'.svg';
        Storage::disk('public')->put($path, $svg);

        return $path;
    }

    /** Lignes du fichier CSV (séparateur « ; »), indexées par l'en-tête. */
    private function rows(string $file): array
    {
        $lines = array_values(array_filter(array_map('trim', file($file)), fn ($l) => $l !== ''));
        $head = str_getcsv(ltrim(array_shift($lines), "\u{FEFF}"), ';');

        return array_map(fn ($l) => array_combine($head, array_pad(str_getcsv($l, ';'), count($head), '')), $lines);
    }
}
