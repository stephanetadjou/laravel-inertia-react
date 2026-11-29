<?php

namespace App\Support;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Builder;

/**
 * Univers de lancement de ConnectlyX (29/11/2026) : beauté, bien-être, fitness,
 * puis santé douce et studios photo / mise en beauté. Une seule logique (remplir
 * l'agenda de la semaine), une clientèle proche.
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
        'beaute' => ['label' => 'Beauté', 'icon' => '💇', 'sector' => 'beaute', 'metiers' => [
            'Salon de coiffure', 'Barbier', 'Tresses et perruques', 'Institut de beauté', 'Manucure et pédicure', 'Maquillage et esthétique', 'Tatouage et piercing',
        ]],
        'bien_etre' => ['label' => 'Bien-être', 'icon' => '💆', 'sector' => 'sante', 'metiers' => [
            'Spa et massages', 'Hammam et sauna', 'Soins du corps', 'Sophrologie et relaxation', 'Coach bien-être',
        ]],
        'fitness' => ['label' => 'Fitness', 'icon' => '🏋️', 'sector' => 'sport', 'metiers' => [
            'Salle de sport', 'Coaching sportif', 'Coach sportif à domicile', 'Yoga et Pilates', 'Danse', 'Arts martiaux', 'Club sportif', 'Piscine et centre aquatique',
        ]],
        // Clé historique « sante_douce » : affiché « Santé et soins » (sourire, vision, corps).
        'sante_douce' => ['label' => 'Santé et soins', 'icon' => '🌿', 'sector' => 'sante', 'metiers' => [
            'Kinésithérapie', 'Ostéopathie', 'Nutrition', 'Coach nutrition', 'Psychologue', 'Cabinet dentaire', 'Orthodontiste', 'Opticien', 'Ophtalmologue',
        ]],
        'maman_bebe' => ['label' => 'Maman et bébé', 'icon' => '🤱', 'sector' => 'sante', 'metiers' => [
            'Massage prénatal', 'Yoga prénatal', 'Préparation à la naissance', 'Soins post-partum', 'Massage bébé', 'Photo grossesse et naissance',
        ]],
        'photo' => ['label' => 'Photo et mise en beauté', 'icon' => '📸', 'sector' => 'pro', 'metiers' => [
            'Photographe et vidéaste', 'Maquillage événementiel', 'Coiffure de mariée', 'Wedding planner',
        ]],
    ];

    /** Métiers dont le secteur du SaaS diffère de celui de leur univers (préréglages ClientlyX). */
    private const METIER_SECTOR = [
        'Opticien' => 'optique', 'Maquillage événementiel' => 'beaute', 'Coiffure de mariée' => 'beaute', 'Photo grossesse et naissance' => 'pro',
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
    private const SECTOR_DEFAULT = ['beaute' => 'beaute', 'sport' => 'fitness'];

    /** @return list<string> univers affichés sur ConnectlyX */
    public static function enabled(): array
    {
        $keys = array_filter(array_map('trim', explode(',', (string) config('services.fahber.universes', ''))));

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

    public const OTHER_UNIVERSE = 'bien_etre';

    /** Univers d'une entreprise s'il est affiché sur ConnectlyX, sinon null. */
    public static function of(Organization $organization): ?string
    {
        // Univers choisi à la création (métier libre compris), sinon déduit du métier ou du secteur.
        $chosen = $organization->marketplace_universe;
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
        return self::ALL[$key]['label'] ?? 'Autres activités';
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
