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
