<?php

namespace App\Console\Commands;

use App\Models\Organization;
use App\Services\Audit;
use Illuminate\Console\Command;

/**
 * Met une entreprise « À la une » sur ConnectlyX (espace pub payant) pour N
 * jours, ou la retire avec 0. En attendant l'écran du back-office.
 */
class ConnectlyxFeature extends Command
{
    protected $signature = 'connectlyx:a-la-une {slug : slug de l\'entreprise} {jours=30 : durée en jours, 0 pour retirer}';

    protected $description = 'Met une entreprise à la une de ConnectlyX (espace sponsorisé) ou la retire';

    public function handle(): int
    {
        $organization = Organization::where('slug', $this->argument('slug'))->first();
        if (! $organization) {
            $this->error('Entreprise introuvable.');

            return self::FAILURE;
        }

        $days = (int) $this->argument('jours');
        $organization->forceFill(['marketplace_featured_until' => $days > 0 ? today()->addDays($days - 1) : null])->save();
        Audit::record('platform.marketplace_featured', $organization, $days > 0 ? "À la une ConnectlyX pendant {$days} jours" : 'Retirée de la une ConnectlyX', ['jours' => $days], organizationId: $organization->id);

        $this->info($days > 0 ? "{$organization->name} est à la une jusqu'au ".$organization->marketplace_featured_until->format('d/m/Y').'.' : "{$organization->name} n'est plus à la une.");

        return self::SUCCESS;
    }
}
