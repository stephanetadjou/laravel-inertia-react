<?php

namespace App\Services;

use App\Models\MarketplaceAccount;
use App\Models\MarketplaceClaim;
use App\Models\Organization;
use Illuminate\Support\Facades\DB;

/**
 * Vitrines « à revendiquer » : créées par Belyah à partir d'informations publiques
 * (nom, métier, adresse, téléphone), sans réservation en ligne. Le pro demande à en
 * prendre le contrôle ; une fois la demande validée par l'équipe, son numéro WhatsApp
 * devient propriétaire de la vitrine (connexion par code, espace Gérer, logiciel).
 */
class MarketplaceClaims
{
    public const UNCLAIMED = 'unclaimed';

    public static function isUnclaimed(Organization $organization): bool
    {
        return $organization->claim_status === self::UNCLAIMED;
    }

    public function approve(MarketplaceClaim $claim): MarketplaceAccount
    {
        return DB::transaction(function () use ($claim) {
            $organization = $claim->organization;
            $account = MarketplaceAccount::firstOrCreate(['phone' => $claim->phone], ['name' => $claim->name]);
            $account->organizations()->syncWithoutDetaching([$organization->id => ['role' => 'owner']]);

            $organization->forceFill(['claim_status' => null, 'booking_settings' => [...($organization->booking_settings ?? []), 'enabled' => true]])->save();
            // Le compte logiciel créé avec la vitrine prend le nom du pro.
            $organization->users()->orderBy('id')->first()?->forceFill(['name' => $claim->name])->save();

            $claim->forceFill(['status' => 'approved', 'decided_at' => now()])->save();
            MarketplaceClaim::where('organization_id', $organization->id)->where('status', 'pending')
                ->whereKeyNot($claim->id)->update(['status' => 'rejected', 'decided_at' => now()]);

            Audit::record('marketplace.claim_approved', $organization, 'Vitrine confiée à '.$claim->name, ['claim_id' => $claim->id, 'phone' => $claim->phone], organizationId: $organization->id);

            return $account;
        });
    }

    public function reject(MarketplaceClaim $claim): void
    {
        $claim->forceFill(['status' => 'rejected', 'decided_at' => now()])->save();
        Audit::record('marketplace.claim_rejected', $claim->organization, 'Revendication refusée', ['claim_id' => $claim->id], organizationId: $claim->organization_id);
    }
}
