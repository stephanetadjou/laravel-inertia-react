<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Quartiers connus de Libreville et position approximative de leur centre :
 * sert à afficher le quartier et à placer une vitrine importée sur la carte
 * tant que le pro n'a pas précisé son adresse.
 */
class LibrevilleQuartiers
{
    /** mot-clé (sans accent, minuscules) => [nom affiché, latitude, longitude] */
    public const LIST = [
        'glass' => ['Glass', 0.3835, 9.4430],
        'montee de louis' => ['Louis', 0.4080, 9.4370],
        'louis' => ['Louis', 0.4080, 9.4370],
        'renovation' => ['Rénovation', 0.3950, 9.4560],
        'centre-ville' => ['Centre-ville', 0.3920, 9.4520],
        'centre ville' => ['Centre-ville', 0.3920, 9.4520],
        'akebe' => ['Akébé', 0.3780, 9.4680],
        'nzeng' => ['Nzeng-Ayong', 0.4180, 9.4970],
        'mindoube' => ['Mindoubé', 0.3800, 9.4950],
        'owendo' => ['Owendo', 0.2930, 9.5020],
        'lalala' => ['Lalala', 0.3700, 9.4750],
        'batterie' => ['Batterie IV', 0.4320, 9.4370],
        'bord de mer' => ['Bord de mer', 0.4000, 9.4400],
        'independance' => ['Bord de mer', 0.4000, 9.4400],
        'gue-gue' => ['Gué-Gué', 0.4280, 9.4620],
        'guegue' => ['Gué-Gué', 0.4280, 9.4620],
        'akanda' => ['Akanda', 0.4800, 9.4200],
        'charbonnage' => ['Charbonnages', 0.4450, 9.4250],
        'okala' => ['Okala', 0.4650, 9.4400],
        'oloumi' => ['Oloumi', 0.3750, 9.4550],
        'cocotier' => ['Les Cocotiers', 0.4120, 9.4400],
        'quaben' => ['Quaben', 0.4050, 9.4550],
        'plein ciel' => ['Plein Ciel', 0.4000, 9.4800],
        'mont-bouet' => ['Mont-Bouët', 0.3980, 9.4650],
        'mont bouet' => ['Mont-Bouët', 0.3980, 9.4650],
        'nkembo' => ['Nkembo', 0.4020, 9.4680],
        'sabliere' => ['La Sablière', 0.4750, 9.4150],
        'sobraga' => ['Ancienne Sobraga', 0.3890, 9.4690],
        'akande' => ['Akandé', 0.3950, 9.4780],
        'jean paul' => ['Jean-Paul II', 0.4050, 9.4500],
        'jean-paul' => ['Jean-Paul II', 0.4050, 9.4500],
        'rawiri' => ['Centre-ville', 0.3920, 9.4520],
        'deemin' => ['Centre-ville', 0.3920, 9.4520],
        'pk' => ['PK', 0.3600, 9.5100],
        'ocean' => ['Bord de mer', 0.4000, 9.4400],
        'saoti' => ['Saoti', 0.3700, 9.4400],
        'likouala' => ['Likouala', 0.3850, 9.4600],
        'cecado' => ['Louis', 0.4080, 9.4370],
        'kalikak' => ['Kalikak', 0.4150, 9.4700],
        'angondje' => ['Angondjé', 0.5200, 9.4300],
        'avorbam' => ['Avorbam', 0.4100, 9.4800],
        'saint-germain' => ['Saint-Germain', 0.4000, 9.4700],
        'gigi' => ['Rond-point Gigi', 0.4100, 9.4650],
        'la pompe' => ['Carrefour La Pompe', 0.4050, 9.4700],
    ];

    /** @return array{0:string,1:float,2:float}|null */
    public static function find(string $address): ?array
    {
        $a = ' '.strtolower(Str::ascii($address)).' ';
        foreach (self::LIST as $key => $q) {
            if (preg_match('/(^|[^a-z])'.preg_quote($key, '/').'([^a-z]|$)/', $a)) {
                return $q;
            }
        }

        return null;
    }
}
