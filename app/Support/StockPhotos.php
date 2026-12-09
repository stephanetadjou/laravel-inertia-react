<?php

namespace App\Support;

use App\Models\CatalogItem;
use App\Models\Organization;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Photos professionnelles libres de droits (Unsplash, licence commerciale gratuite)
 * par métier, dans resources/stock/belyah/{famille}. Elles illustrent les vitrines
 * « à revendiquer » en attendant les vraies photos du pro. Chaque vitrine reçoit
 * des photos différentes de ses voisines (choix selon l'identifiant de l'entreprise).
 */
class StockPhotos
{
    private const DIR = 'stock/belyah';

    /** Mot-clé du nom de la prestation => famille de photos. */
    private const FAMILIES = [
        'shooting' => 'photo',
        'mariage' => 'photo',
        'seance' => 'fitness',
        'abonnement' => 'fitness',
        'coaching' => 'fitness',
        'barbe' => 'barbier',
        'degrade' => 'barbier',
        'homme' => 'barbier',
        'visage' => 'visage',
        'corps' => 'massage',
        'massage' => 'massage',
        'manucure' => 'manucure',
        'pedicure' => 'manucure',
        'vernis' => 'manucure',
        'ongle' => 'manucure',
        'coiffure' => 'coiffure',
        'tresse' => 'coiffure',
        'brushing' => 'coiffure',
    ];

    public static function familyOf(string $service): string
    {
        $name = Str::lower(Str::ascii($service));
        foreach (self::FAMILIES as $word => $family) {
            if (str_contains($name, $word)) {
                return $family;
            }
        }

        return 'salon';
    }

    /**
     * Toutes les vitrines à revendiquer : chaque photo de la banque ne sert qu'à une seule
     * vitrine (pas deux entreprises avec la même image). Les vitrines publiées passent d'abord.
     */
    public static function applyAll(): int
    {
        $used = [];
        $count = 0;
        $orgs = Organization::where('claim_status', 'unclaimed')->orderByDesc('marketplace_listed')->orderBy('id')->get();
        foreach ($orgs as $organization) {
            if (CatalogItem::where('organization_id', $organization->id)->where('image_path', 'like', '%salon-%.png')->exists()) {
                continue; // vraies photos fournies (ex. Adora)
            }
            foreach (CatalogItem::where('organization_id', $organization->id)->orderBy('id')->get() as $item) {
                $files = glob(resource_path(self::DIR.'/'.self::familyOf($item->name).'/*.jpg')) ?: [];
                sort($files, SORT_NATURAL);
                $free = array_values(array_diff($files, $used));
                if ($free === []) {
                    continue;
                }
                $file = $free[$organization->id % count($free)];
                $used[] = $file;
                $path = "vitrines/{$organization->id}/catalogue/".Str::slug($item->name).'.jpg';
                Storage::disk('public')->put($path, file_get_contents($file));
                $item->forceFill(['image_path' => $path])->save();
                $count++;
            }
        }

        return $count;
    }

    /** Remplace les images des prestations de la vitrine par des photos de leur métier. */
    public static function apply(Organization $organization): int
    {
        $used = [];
        $count = 0;
        foreach (CatalogItem::where('organization_id', $organization->id)->orderBy('id')->get() as $i => $item) {
            $family = self::familyOf($item->name);
            $files = glob(resource_path(self::DIR."/{$family}/*.jpg")) ?: [];
            if ($files === []) {
                continue;
            }
            sort($files, SORT_NATURAL);
            // Décalage selon l'entreprise et la position : deux vitrines voisines n'ont pas les mêmes photos.
            $n = ($organization->id * 3 + $i) % count($files);
            while (in_array($files[$n], $used, true) && count($used) < count($files)) {
                $n = ($n + 1) % count($files);
            }
            $used[] = $files[$n];

            $path = "vitrines/{$organization->id}/catalogue/".Str::slug($item->name).'.jpg';
            Storage::disk('public')->put($path, file_get_contents($files[$n]));
            if ($item->image_path && $item->image_path !== $path) {
                Storage::disk('public')->delete($item->image_path);
            }
            $item->forceFill(['image_path' => $path])->save();
            $count++;
        }

        return $count;
    }
}
