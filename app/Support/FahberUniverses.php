<?php

namespace App\Support;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Builder;

/**
 * Les 4 univers de ConnectlyX (30/11/2026) : « Prenez soin de vous, révélez
 * votre meilleure version. » Éclat (beauté), Énergie (forme), Vitalité
 * (santé et bien-être), Image (visibilité et marque personnelle).
 *
 * Un univers regroupe des métiers (organizations.activity) et pointe vers un
 * secteur du SaaS (préréglages, modules). Une entreprise sans métier connu prend
 * l'univers par défaut de son secteur. Les univers affichés se règlent par
 * FAHBER_UNIVERSES (liste séparée par des virgules) ; les autres secteurs
 * restent dans le SaaS mais n'apparaissent pas sur ConnectlyX.
 */
class FahberUniverses
{
    /** @var array<string, array{label: string, icon: string, sector: string, metiers: list<string>}> */
    public const ALL = [
        'eclat' => ['label' => 'Éclat', 'icon' => '💇', 'sector' => 'beaute', 'metiers' => [
            'Salon de coiffure', 'Barbier', 'Tresses et perruques', 'Locks et coiffures naturelles', 'Manucure et pédicure', 'Maquillage et esthétique',
            'Extensions de cils et sourcils', 'Institut de beauté', 'Épilation', 'Tatouage et piercing', 'Henné et body art', 'Conseil en image et relooking',
        ]],
        'energie' => ['label' => 'Énergie', 'icon' => '🏋️', 'sector' => 'sport', 'metiers' => [
            'Salle de sport', 'Coaching sportif', 'Coach sportif à domicile', 'Danse', 'Yoga et Pilates', 'Yoga prénatal', 'Arts martiaux', 'Boxe',
            'Piscine et centre aquatique', 'CrossFit et entraînement fonctionnel', 'Club sportif', 'Sport pour enfants', 'Remise en forme après la grossesse',
        ]],
        'vitalite' => ['label' => 'Vitalité', 'icon' => '🌿', 'sector' => 'sante', 'metiers' => [
            'Spa et massages', 'Hammam et sauna', 'Soins du corps', 'Kinésithérapie', 'Ostéopathie', 'Cabinet dentaire', 'Orthodontiste', 'Nutrition', 'Coach nutrition',
            'Opticien', 'Ophtalmologue', 'Dermatologie', 'Sophrologie et relaxation', 'Psychologue', 'Coach bien-être', 'Podologie', 'Médecines douces',
            'Massage prénatal', 'Préparation à la naissance', 'Soins post-partum', 'Massage bébé',
        ]],
        'image' => ['label' => 'Image', 'icon' => '📸', 'sector' => 'pro', 'metiers' => [
            'Photographe et vidéaste', 'Photo grossesse et naissance', 'Studio photo', 'Création de contenu', 'Community manager', 'Graphiste',
            'Styliste et couturier', 'Personal shopper', 'Coach en prise de parole', 'Maquillage événementiel', 'Coiffure de mariée', 'Wedding planner',
            'Décoration d’événements', 'Impression et supports',
        ]],
    ];

    /** Anciennes clés (29/11/2026) → univers d'aujourd'hui. */
    public const LEGACY = [
        'beaute' => 'eclat', 'fitness' => 'energie', 'bien_etre' => 'vitalite', 'sante_douce' => 'vitalite', 'maman_bebe' => 'vitalite', 'photo' => 'image',
    ];

    /** Métiers « Maman et bébé » (filtre transversal aux univers). */
    public const MAMAN_BEBE = [
        'Yoga prénatal', 'Remise en forme après la grossesse', 'Massage prénatal', 'Préparation à la naissance', 'Soins post-partum', 'Massage bébé', 'Photo grossesse et naissance',
    ];

    /** Clé d'univers à jour (accepte les anciennes clés). */
    public static function key(?string $key): ?string
    {
        return $key === null ? null : (self::LEGACY[$key] ?? $key);
    }

    /** Métiers dont le secteur du SaaS diffère de celui de leur univers (préréglages ClientlyX). */
    private const METIER_SECTOR = [
        'Opticien' => 'optique', 'Maquillage événementiel' => 'beaute', 'Coiffure de mariée' => 'beaute', 'Conseil en image et relooking' => 'beaute', 'Styliste et couturier' => 'beaute',
    ];

    /** Secteur du SaaS d'un métier choisi dans un univers. */
    public static function sectorFor(string $universe, ?string $activity): string
    {
        return self::METIER_SECTOR[$activity ?? ''] ?? self::ALL[$universe]['sector'];
    }

    /** Profils sur ConnectlyX : un établissement, ou un indépendant (coach, praticien) sans structure. */
    public const PROFILES = ['structure', 'independant'];

    /** Où un indépendant reçoit ou suit ses clients. */
    public const MODES = ['domicile' => 'À domicile', 'en_ligne' => 'En ligne', 'sur_place' => 'Dans mon espace'];

    /**
     * Univers d'une entreprise sans métier renseigné, selon son secteur. Santé
     * et services pro mélangent des métiers hors ConnectlyX (clinique, agence web) :
     * il leur faut un métier de la liste.
     */
    private const SECTOR_DEFAULT = ['beaute' => 'eclat', 'sport' => 'energie'];

    /** @return list<string> univers affichés sur ConnectlyX */
    public static function enabled(): array
    {
        $keys = array_filter(array_map(fn ($k) => self::key(trim($k)), explode(',', (string) config('services.fahber.universes', ''))));

        return array_values(array_intersect($keys ?: array_keys(self::ALL), array_keys(self::ALL)));
    }

    /** @return array<string, array{label: string, icon: string, sector: string, metiers: list<string>}> */
    public static function active(): array
    {
        return array_intersect_key(self::ALL, array_flip(self::enabled()));
    }

    /** Univers d'un métier (activité), ou null. */
    public static function ofActivity(?string $activity): ?string
    {
        foreach (self::ALL as $key => $u) {
            if ($activity !== null && in_array($activity, $u['metiers'], true)) {
                return $key;
            }
        }

        return null;
    }

    /** « Autre » à la création : métier libre, rangé dans le bien-être. */
    public const OTHER = 'autre';

    public const OTHER_UNIVERSE = 'vitalite';

    /** Univers d'une entreprise s'il est affiché sur ConnectlyX, sinon null. */
    public static function of(Organization $organization): ?string
    {
        // Univers choisi à la création (métier libre compris), sinon déduit du métier ou du secteur.
        $chosen = self::key($organization->marketplace_universe);
        if (filled($chosen) && isset(self::ALL[$chosen])) {
            $key = $chosen;
        } else {
            $key = filled($organization->activity)
                ? self::ofActivity($organization->activity)
                : (self::SECTOR_DEFAULT[$organization->sector ?? ''] ?? null);
        }

        return $key !== null && in_array($key, self::enabled(), true) ? $key : null;
    }

    public static function label(string $key): string
    {
        return self::ALL[self::key($key)]['label'] ?? 'Autres activités';
    }

    /** Ne garde que les entreprises des univers affichés (même règle que of()). */
    public static function scope(Builder $query): Builder
    {
        $active = self::active();
        $metiers = array_merge(...array_values(array_map(fn ($u) => $u['metiers'], $active ?: [['metiers' => []]])));
        $sectors = array_keys(array_filter(self::SECTOR_DEFAULT, fn ($key) => isset($active[$key])));

        $universes = array_keys($active) ?: ['-'];

        return $query->where(fn ($q) => $q
            ->whereIn('marketplace_universe', $universes)
            ->orWhere(fn ($q) => $q->whereNull('marketplace_universe')->where(fn ($q) => $q
                ->whereIn('activity', $metiers ?: ['-'])
                ->orWhere(fn ($q) => $q->where(fn ($q) => $q->whereNull('activity')->orWhere('activity', ''))->whereIn('sector', $sectors ?: ['-'])))));
    }
}
