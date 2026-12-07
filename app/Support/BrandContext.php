<?php

namespace App\Support;

use Illuminate\Http\Request;

/**
 * Marque affichée par le logiciel (habillage) : celle de l'entreprise de l'utilisateur
 * connecté, sinon celle de l'adresse (pro.belyah.com = Belyah, pour la connexion),
 * sinon ClientlyX. Un seul code, un habillage par marque.
 */
class BrandContext
{
    public static function current(?Request $request = null): string
    {
        $request ??= request();
        $org = $request->user()?->organization;
        if ($org !== null) {
            return $org->brandKey();
        }

        return self::fromHost($request);
    }

    /** Marque lue sans compte connecté : adresse du site, ou ?marque=belyah. */
    public static function fromHost(Request $request): string
    {
        return str_contains(strtolower((string) $request->getHost()), 'belyah') || $request->query('marque') === 'belyah' ? 'belyah' : 'clientlyx';
    }

    public static function name(string $brand): string
    {
        return $brand === 'belyah' ? 'Belyah Pro' : 'ClientlyX';
    }
}
