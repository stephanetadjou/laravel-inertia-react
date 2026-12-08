<?php

namespace App\Services;

use App\Models\AiUsage;
use App\Models\Organization;
use App\Models\Store;

/**
 * Compteur commun des messages WhatsApp automatiques (rappels, relances,
 * robot, bienvenue…) : tout envoi sans action d'un membre de l'équipe passe
 * par ici. Les réponses de l'assistant IA ont leur propre plafond
 * (Assistant::monthlyQuota) et ne sont pas comptées deux fois.
 *
 * Plafond : pendant l'essai, 25 messages pour toute la durée de l'essai.
 * Un établissement qui envoie par son propre compte Meta n'est pas plafonné :
 * c'est Meta qui le facture.
 */
class AutoMessageQuota
{
    /** Envois faits par une personne, ou déjà comptés ailleurs. */
    private const NOT_AUTOMATIC = ['manual', 'assistant', 'ai'];

    public static function isAutomatic(string $origin): bool
    {
        return ! in_array($origin, self::NOT_AUTOMATIC, true);
    }

    public static function limit(Organization $organization): ?int
    {
        return $organization->onActiveTrial() ? (int) config('clientlyx_ai.trial_auto_messages', 25) : null;
    }

    public static function used(Organization $organization): int
    {
        $query = AiUsage::where('organization_id', $organization->id);
        if ($organization->onActiveTrial() && $organization->trial_ends_at) {
            $query->where('month', '>=', $organization->trial_ends_at->copy()->subDays(Organization::TRIAL_DAYS)->format('Y-m'));
        } else {
            $query->where('month', now()->format('Y-m'));
        }

        return (int) $query->sum('auto_messages');
    }

    public static function allows(Store $store): bool
    {
        $organization = $store->organization;
        if (! $organization || $store->usesOwnWhatsAppAccount()) {
            return true;
        }
        $limit = self::limit($organization);

        return $limit === null || self::used($organization) < $limit;
    }

    public static function count(Store $store): void
    {
        if ($store->organization && ! $store->usesOwnWhatsAppAccount()) {
            $usage = AiUsage::firstOrCreate(['organization_id' => $store->organization_id, 'month' => now()->format('Y-m')]);
            $usage->increment('auto_messages');
        }
    }
}
