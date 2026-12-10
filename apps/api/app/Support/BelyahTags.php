<?php

namespace App\Support;

use App\Models\Organization;
use Illuminate\Support\Str;

/**
 * Catégories des vitrines Belyah : pour qui (femme, homme, enfant, mixte), spécialités
 * par métier et « à domicile ». Filtres de l'annuaire et mots de la recherche ; le pro
 * les choisit dans Gérer, l'import des vitrines à revendiquer les déduit du nom.
 */
class BelyahTags
{
    /** groupe => [libellé, [clé => [libellé, icône, mots qui la font deviner]]] */
    public const GROUPS = [
        'pour' => ['Pour qui', [
            'femme' => ['Femme', '👩🏾', []],
            'homme' => ['Homme', '👨🏾', ['barber', 'barbier', 'masculin', 'homme', "men's", ' men ']],
            'enfant' => ['Enfant', '🧒🏾', ['enfant', 'kids', 'bebe']],
            'mixte' => ['Mixte', '👫🏾', ['mixte', 'unisexe']],
        ]],
        'coiffure' => ['Coiffure', [
            'coiffure-africaine' => ['Coiffure africaine', '👩🏾‍🦱', ['tresse', 'natte', 'vanille', 'africain', 'braid']],
            'cheveux-naturels' => ['Cheveux naturels et crépus', '🌿', ['naturel', 'crepu', 'afro', 'boucle', 'frisette', 'twist']],
            'locks' => ['Locks', '🦁', ['lock', 'dread']],
            'tissages-perruques' => ['Tissages et perruques', '💁🏾‍♀️', ['tissage', 'perruque', 'wig', 'lace']],
            'lissage' => ['Lissage et défrisage', '✨', ['lissage', 'defrisage', 'keratine', 'bresilien']],
            'coiffure-europeenne' => ['Coiffure européenne', '💇🏼‍♀️', ['europeen', 'meche', 'balayage']],
            'coiffure-libanaise' => ['Coiffure libanaise et orientale', '🌙', ['libanais', 'oriental']],
            'coiffure-indienne' => ['Coiffure indienne', '🪷', ['indien', 'namaskar']],
            'mariage' => ['Mariage et soirée', '👰🏾', ['mariage', 'mariee', 'soiree']],
        ]],
        'barbier' => ['Barbier', [
            'coupe-homme' => ['Coupe homme et dégradé', '💈', ['barber', 'barbier', 'degrade', 'masculin', "men's"]],
            'barbe' => ['Barbe', '🧔🏾', ['barbe', 'barber', 'rasage']],
            'traces' => ['Tracés et motifs', '〰️', ['trace', 'motif', 'design']],
        ]],
        'ongles' => ['Ongles', [
            'manucure' => ['Manucure et pédicure', '💅🏾', ['manucure', 'pedicure', 'nail', 'ongle']],
            'semi-permanent' => ['Vernis semi-permanent', '💖', ['semi-permanent', 'vernis']],
            'gel-capsules' => ['Gel et capsules', '💎', ['gel', 'capsule', 'faux ongle', 'resine']],
            'nail-art' => ['Nail art', '🎨', ['nail art', 'nailart']],
        ]],
        'esthetique' => ['Esthétique', [
            'soins-visage' => ['Soins du visage', '🧖🏾‍♀️', ['visage', 'facial', 'beaute', 'beauty', 'esthetique']],
            'maquillage' => ['Maquillage', '💄', ['maquillage', 'makeup', 'make up']],
            'cils-sourcils' => ['Cils et sourcils', '👁️', ['sourcil', 'extension de cils', 'lash', 'microblading']],
            'epilation' => ['Épilation', '🪒', ['epilation', 'cire', 'laser']],
            'henne' => ['Henné et body art', '🖐🏾', ['henne', 'tatouage', 'piercing']],
        ]],
        'bien-etre' => ['Bien-être', [
            'massage' => ['Massage', '💆🏾', ['massage']],
            'spa' => ['Spa, hammam, sauna', '🛁', ['spa', 'hammam', 'sauna']],
            'soins-corps' => ['Soins du corps', '🧴', ['corps', 'gommage', 'enveloppement']],
            'minceur' => ['Minceur', '⚖️', ['minceur', 'amincissant', 'drainage']],
        ]],
        'sport' => ['Sport', [
            'musculation' => ['Musculation', '🏋🏾', ['gym', 'musculation', 'body', 'force', 'salle de sport']],
            'fitness-cardio' => ['Fitness et cardio', '🏃🏾‍♀️', ['fitness', 'cardio', 'energy']],
            'coaching' => ['Coaching personnel', '📣', ['coach', 'one on one', 'coaching', 'particulier']],
            'cours-collectifs' => ['Cours collectifs', '👯🏾', ['cours collectif', 'zumba', 'aerobic', 'club']],
            'yoga-pilates' => ['Yoga et Pilates', '🧘🏾‍♀️', ['yoga', 'pilates']],
            'boxe' => ['Boxe et arts martiaux', '🥊', ['boxe', 'boxing', 'karate', 'judo', 'taekwondo']],
            'natation' => ['Piscine et natation', '🏊🏾', ['piscine', 'natation', 'aquatique']],
            'gymnastique' => ['Gymnastique', '🤸🏾', ['gymnastique']],
        ]],
        'image' => ['Photo et vidéo', [
            'portrait' => ['Portrait et shooting', '📸', ['portrait', 'shooting', 'photo']],
            'mariage-evenement' => ['Mariage et événements', '💍', ['mariage', 'wedding', 'evenement', 'bellimages']],
            'video' => ['Vidéo et films', '🎬', ['video', 'film', 'production']],
            'photo-identite' => ['Photo d’identité et tirages', '🪪', ['identite', 'labo', 'tirage', 'color']],
        ]],
        'pratique' => ['Pratique', [
            'domicile' => ['À domicile', '🏠', ['domicile']],
        ]],
    ];

    /** @return array<string, array{label: string, icon: string, group: string}> */
    public static function all(): array
    {
        $out = [];
        foreach (self::GROUPS as $group => [, $tags]) {
            foreach ($tags as $key => [$label, $icon]) {
                $out[$key] = ['label' => $label, 'icon' => $icon, 'group' => $group];
            }
        }

        return $out;
    }

    /** Liste pour les écrans (groupes et catégories). */
    public static function catalog(): array
    {
        return collect(self::GROUPS)->map(fn ($g, $key) => [
            'key' => $key,
            'label' => $g[0],
            'tags' => collect($g[1])->map(fn ($t, $k) => ['value' => $k, 'label' => $t[0], 'icon' => $t[1]])->values(),
        ])->values()->all();
    }

    /** @param  list<string>  $tags */
    public static function clean(array $tags): array
    {
        return array_values(array_intersect(array_keys(self::all()), $tags));
    }

    /** Catégories d'une vitrine, choisies par le pro (sinon devinées). */
    public static function of(Organization $organization): array
    {
        return is_array($organization->marketplace_tags) ? self::clean($organization->marketplace_tags) : [];
    }

    /** Devine les catégories d'après le nom, le métier et les prestations ; « Femme » par défaut. */
    public static function guess(string $text, string $default = 'femme'): array
    {
        // Studio photo : seulement « pour qui » et les catégories photo (pas « coiffure de mariée »).
        if ($default === 'mixte' && str_contains(mb_strtolower($text), 'shooting')) {
            return array_values(array_filter(self::guess($text, 'none'), fn ($t) => in_array(self::all()[$t]['group'] ?? 'none', ['image'], true))) ?: ['portrait'];
        }
        $t = ' '.Str::lower(Str::ascii($text)).' ';
        $found = [];
        foreach (self::GROUPS as [, $tags]) {
            foreach ($tags as $key => [, , $words]) {
                foreach ($words as $w) {
                    if (str_contains($t, Str::ascii($w))) {
                        $found[] = $key;
                        break;
                    }
                }
            }
        }
        if (! array_intersect($found, ['homme', 'femme', 'mixte'])) {
            $found[] = $default;
        }

        return self::clean(array_unique($found));
    }
}
