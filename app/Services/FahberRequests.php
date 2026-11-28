<?php

namespace App\Services;

use App\Models\CatalogItem;
use App\Models\MarketplaceAccount;
use App\Models\Organization;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Annonces des habitants sur Fahber : publication, entreprises qui
 * correspondent (catégorie → secteurs, mots de l'annonce dans le catalogue,
 * même ville), WhatsApp « annonce publiée » avec le nombre de profils.
 */
class FahberRequests
{
    /** Catégorie d'annonce → libellé et secteurs ClientlyX qui y répondent. */
    public const CATEGORIES = [
        'cours' => ['Cours particuliers', ['formation']],
        'garde' => ['Garde d’enfants', ['formation', 'pro']],
        'logement' => ['Logement', ['immobilier']],
        'menage' => ['Ménage et services à domicile', ['technique', 'pro']],
        'depannage' => ['Plomberie et dépannage', ['technique']],
        'chauffeur' => ['Chauffeur et transport', ['location', 'vehicules']],
        'traiteur' => ['Traiteur et événements', ['pro']],
        'beaute' => ['Beauté et bien-être', ['beaute', 'sante']],
        'autre' => ['Autre', []],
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
            FahberAuth::whatsapp()->sendTemplate($account->phone, (string) config('services.fahber.request_template'), (string) config('services.fahber.template_language'),
                [Str::limit($request->title, 60), (string) $count, $url]);
        } catch (\Throwable $e) {
            Log::warning('Fahber : annonce publiée non signalée', ['request_id' => $id, 'error' => $e->getMessage()]);
        }

        return $request;
    }

    /** Entreprises publiées qui correspondent à la demande, les plus proches du besoin d'abord. */
    public function matches(object $request): Collection
    {
        $sectors = self::CATEGORIES[$request->category][1] ?? [];
        $words = array_slice(KnowledgeBase::tokens($request->title.' '.$request->body), 0, 8);

        $orgs = Organization::query()->where('marketplace_listed', true)
            ->whereHas('stores', fn ($q) => $q->whereRaw('lower(city) = ?', [mb_strtolower($request->city)]))
            ->with('stores:id,organization_id,city')->get();

        return $orgs->map(function (Organization $o) use ($sectors, $words) {
            $score = in_array($o->sector, $sectors, true) ? 2 : 0;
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
        return self::CATEGORIES[$category][0] ?? 'Autre';
    }
}
