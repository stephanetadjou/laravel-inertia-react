<?php

namespace App\Services;

use App\Models\CatalogItem;
use App\Models\MarketplaceAccount;
use App\Models\Organization;
use App\Support\FahberUniverses;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Annonces des habitants sur ConnectlyX : publication, entreprises qui
 * correspondent (catégorie → secteurs, mots de l'annonce dans le catalogue,
 * même ville), WhatsApp « annonce publiée » avec le nombre de profils.
 */
class FahberRequests
{
    /** Catégorie d'annonce → libellé et secteurs ClientlyX qui y répondent. */
    /** Catégories d'annonce = univers de ConnectlyX (+ Autre) : [libellé, secteurs du SaaS]. */
    public const CATEGORIES = [
        'eclat' => ['Éclat : coiffure, ongles, maquillage', ['beaute']],
        'energie' => ['Énergie : sport, danse, coaching', ['sport']],
        'vitalite' => ['Vitalité : massage, kiné, soins', ['sante', 'optique', 'beaute']],
        'image' => ['Image : photo, vidéo, branding', ['pro', 'beaute']],
        'autre' => ['Autre', []],
    ];

    /** Anciennes catégories, gardées pour l'affichage des annonces déjà publiées. */
    private const LEGACY = [
        'cours' => 'Cours particuliers', 'garde' => 'Garde d’enfants', 'logement' => 'Logement', 'menage' => 'Ménage et services à domicile',
        'beaute' => 'Beauté', 'bien_etre' => 'Bien-être', 'fitness' => 'Fitness', 'sante_douce' => 'Santé et soins', 'maman_bebe' => 'Maman et bébé', 'photo' => 'Photo',
        'depannage' => 'Plomberie et dépannage', 'chauffeur' => 'Chauffeur et transport', 'traiteur' => 'Traiteur et événements',
    ];

    public const DAYS = 7;

    /** @param array<string, mixed> $data */
    public function publish(MarketplaceAccount $account, array $data): object
    {
        $id = DB::table('marketplace_requests')->insertGetId([
            'marketplace_account_id' => $account->id,
            'kind' => $data['kind'] ?? 'demande',
            'category' => $data['category'],
            'title' => $data['title'],
            'body' => $data['body'] ?? null,
            'city' => $data['city'],
            'district' => $data['district'] ?? null,
            'budget' => $data['budget'] ?? null,
            'urgent' => false,
            'expires_at' => now()->addDays(self::DAYS),
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $request = DB::table('marketplace_requests')->find($id);
        $count = $request->kind === 'demande' ? $this->matches($request)->count() : 0;
        DB::table('marketplace_requests')->where('id', $id)->update(['matches_count' => $count]);
        $request->matches_count = $count;

        $url = rtrim((string) config('services.connectlyx.url'), '/').'/annonce/suivi/?id='.$id;
        try {
            FahberAuth::whatsapp()->sendTemplate($account->phone, (string) config('services.fahber.request_template'), FahberAuth::language('request'),
                [Str::limit($request->title, 60), (string) $count, $url]);
        } catch (\Throwable $e) {
            Log::warning('ConnectlyX : annonce publiée non signalée', ['request_id' => $id, 'error' => $e->getMessage()]);
        }

        return $request;
    }

    /** Entreprises publiées qui correspondent à la demande, les plus proches du besoin d'abord. */
    public function matches(object $request): Collection
    {
        $sectors = self::CATEGORIES[$request->category][1] ?? [];
        $words = array_slice(KnowledgeBase::tokens($request->title.' '.$request->body), 0, 8);

        $orgs = FahberUniverses::scope(Organization::query()->where('marketplace_listed', true))
            ->whereHas('stores', fn ($q) => $q->whereRaw('lower(city) = ?', [mb_strtolower($request->city)]))
            ->with('stores:id,organization_id,city')->get();

        $category = FahberUniverses::key($request->category);

        return $orgs->map(function (Organization $o) use ($sectors, $words, $category) {
            $score = FahberUniverses::of($o) === $category ? 3 : (in_array($o->sector, $sectors, true) ? 1 : 0);
            if ($words !== []) {
                $names = CatalogItem::where('organization_id', $o->id)->where('active', true)->limit(60)->pluck('name')->implode(' ').' '.$o->marketplace_description;
                $hay = KnowledgeBase::tokens($names);
                $score += count(array_intersect($words, $hay));
            }

            return ['org' => $o, 'score' => $score];
        })->filter(fn ($m) => $m['score'] > 0)->sortByDesc('score')->values();
    }

    public function unlocked(int $requestId): bool
    {
        return DB::table('marketplace_request_unlocks')->where('marketplace_request_id', $requestId)->where('expires_at', '>', now())->exists();
    }

    public static function label(string $category): string
    {
        return self::CATEGORIES[$category][0] ?? self::LEGACY[$category] ?? 'Autre';
    }
}
