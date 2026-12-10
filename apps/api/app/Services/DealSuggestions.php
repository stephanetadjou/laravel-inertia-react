<?php

namespace App\Services;

use App\Models\CatalogItem;
use App\Models\Organization;
use Illuminate\Support\Collection;

/**
 * Bons plans suggérés : les demi-journées creuses des 7 prochains jours (Occupation::quietPeriods),
 * chacune avec un bon plan déjà rédigé (prestation réservable, -20 %), que le gérant
 * publie tel quel ou modifie. Utilisé par l'app Belyah Pro et l'écran « Ma vitrine ».
 */
class DealSuggestions
{
    public const PERCENT = 20;

    public static function forOrganization(Organization $organization): Collection
    {
        $periods = (new Occupation($organization))->quietPeriods();
        $services = CatalogItem::where('organization_id', $organization->id)->where('active', true)->where('type', CatalogItem::TYPE_SERVICE)
            ->where('price', '>', 0)->orderByDesc('bookable_online')->orderByDesc('price')->limit(6)->get(['id', 'name', 'price']);
        $percent = self::PERCENT;

        return collect($periods)->values()->map(function (array $p, int $i) use ($services, $percent) {
            $item = $services->isEmpty() ? null : $services[$i % $services->count()];
            $old = $item ? (int) $item->price : null;
            $price = $old !== null ? (int) (round($old * (100 - $percent) / 100 / 500) * 500) : null;

            return [...$p, 'offer' => [
                'title' => $item ? "-{$percent} % sur {$item->name} {$p['label']}" : "-{$percent} % {$p['label']}",
                'description' => 'Valable '.$p['label'].', sur réservation : il reste '.$p['free_hours'].' h libres.',
                'catalog_item_id' => $item?->id,
                'price' => $price !== null && $price < $old ? $price : null,
                'old_price' => $price !== null && $price < $old ? $old : null,
                'ends_on' => $p['date'],
            ]];
        });
    }
}
