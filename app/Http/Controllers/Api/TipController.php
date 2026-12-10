<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CatalogItem;
use App\Models\MarketplaceTip;
use App\Models\Organization;
use App\Services\FahberAuth;
use App\Support\BelyahTips;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Conseils Belyah : lecture publique (blog /conseils, Zuri, pages générées au
 * build) et rubrique « Mes conseils » de l'espace Gérer. Un conseil de pro
 * part en relecture (pending) et n'est public qu'une fois validé dans /admin.
 */
class TipController extends Controller
{
    /** Conseils publiés : ceux de Belyah et ceux des pros visibles sur Belyah. */
    private function visible(): Builder
    {
        return MarketplaceTip::published()->with('organization')
            ->where(fn ($q) => $q->whereNull('organization_id')->orWhereHas('organization', fn ($o) => $o->where('marketplace_listed', true)
                ->where(fn ($s) => $s->whereNull('status')->orWhere('status', '!=', Organization::STATUS_SUSPENDED))));
    }

    public static function payload(MarketplaceTip $t): array
    {
        $o = $t->organization;

        return [
            'id' => $t->id, 'slug' => $t->slug, 'univers' => $t->univers, 'trade' => $t->trade,
            'trade_label' => BelyahTips::TRADES[$t->trade][1] ?? $t->trade,
            'theme' => $t->theme, 'theme_label' => BelyahTips::THEMES[$t->theme] ?? $t->theme,
            'title' => $t->title, 'summary' => $t->summary, 'steps' => $t->steps ?? [],
            'image_url' => $t->image_url, 'reading_minutes' => (int) $t->reading_minutes,
            'published_at' => $t->published_at?->toDateString(), 'views' => (int) $t->views,
            'author' => $o ? ['name' => $o->name, 'slug' => $o->slug, 'logo_url' => MarketplaceController::publicUrl($o->marketplace_logo),
                // Image principale du pro (première photo du catalogue) : image du conseil par défaut.
                'cover_url' => MarketplaceController::publicUrl(CatalogItem::where('organization_id', $o->id)->where('active', true)->whereNotNull('image_path')->where('image_path', 'not like', '%.svg')->orderBy('id')->value('image_path'))] : null,
        ];
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'tips' => $this->visible()->orderByRaw('organization_id is null')->latest('published_at')->get()->map(fn ($t) => self::payload($t))->values(),
            'themes' => collect(BelyahTips::THEMES)->map(fn ($label, $key) => ['key' => $key, 'label' => $label])->values(),
            'trades' => collect(BelyahTips::TRADES)->map(fn ($v, $key) => ['key' => $key, 'univers' => $v[0], 'label' => $v[1]])->values(),
        ]);
    }

    /** Lecture d'un conseil (compteur) ou clic vers un pro depuis un conseil. */
    public function hit(Request $request, string $slug): JsonResponse
    {
        $column = $request->input('kind') === 'click' ? 'clicks' : 'views';
        MarketplaceTip::published()->where('slug', $slug)->increment($column);

        return response()->json(['ok' => true]);
    }

    // --- Espace Gérer ---------------------------------------------------

    private function own(Request $request, string $slug): Organization
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');

        return $account->organizations()->where('slug', $slug)->first() ?? abort(403, 'Cette entreprise n’est pas dans votre profil.');
    }

    /** Conseils restants ce mois (null = illimité). */
    private function remaining(Organization $o): ?int
    {
        if ($o->pack() !== 'gratuit') {
            return null;
        }

        return max(0, MarketplaceTip::FREE_MONTHLY_LIMIT - MarketplaceTip::where('organization_id', $o->id)->where('created_at', '>=', now()->startOfMonth())->count());
    }

    public function mine(Request $request, string $slug): JsonResponse
    {
        $o = $this->own($request, $slug);

        return response()->json([
            'tips' => MarketplaceTip::where('organization_id', $o->id)->latest('id')->get()->map(fn ($t) => [
                ...self::payload($t->setRelation('organization', $o)), 'status' => $t->status, 'review_note' => $t->review_note, 'clicks' => (int) $t->clicks,
            ])->values(),
            'remaining' => $this->remaining($o),
            'themes' => collect(BelyahTips::THEMES)->map(fn ($label, $key) => ['key' => $key, 'label' => $label])->values(),
            'trades' => collect(BelyahTips::TRADES)->map(fn ($v, $key) => ['key' => $key, 'univers' => $v[0], 'label' => $v[1]])->values(),
        ]);
    }

    public function save(Request $request, string $slug): JsonResponse
    {
        $o = $this->own($request, $slug);
        $data = $request->validate([
            'id' => ['nullable', 'integer'],
            'trade' => ['required', Rule::in(array_keys(BelyahTips::TRADES))],
            'theme' => ['required', Rule::in(array_keys(BelyahTips::THEMES))],
            'title' => ['required', 'string', 'min:10', 'max:160'],
            'summary' => ['required', 'string', 'min:20', 'max:400'],
            'steps' => ['required', 'array', 'min:2', 'max:6'],
            'steps.*.title' => ['required', 'string', 'max:120'],
            'steps.*.text' => ['required', 'string', 'max:600'],
        ], [], ['title' => 'question', 'summary' => 'résumé', 'steps' => 'étapes']);

        $tip = isset($data['id']) ? MarketplaceTip::where('organization_id', $o->id)->findOrFail($data['id']) : new MarketplaceTip(['organization_id' => $o->id]);
        if (! $tip->exists && $this->remaining($o) === 0) {
            return response()->json(['message' => 'Vous avez publié vos '.MarketplaceTip::FREE_MONTHLY_LIMIT.' conseils du mois. Passez à l’offre Solo pour en écrire sans limite.', 'code' => 'tip_limit'], 422);
        }

        $steps = array_values(array_map(fn ($s) => ['title' => trim($s['title']), 'text' => trim($s['text'])], $data['steps']));
        $tip->fill([
            'univers' => BelyahTips::TRADES[$data['trade']][0], 'trade' => $data['trade'], 'theme' => $data['theme'],
            'title' => trim($data['title']), 'summary' => trim($data['summary']), 'steps' => $steps,
            'reading_minutes' => MarketplaceTip::readingMinutes($data['summary'], $steps),
            // Toute modification repasse en relecture.
            'status' => MarketplaceTip::STATUS_PENDING, 'review_note' => null,
        ]);
        $tip->slug ??= MarketplaceTip::uniqueSlug($tip->title);
        $tip->save();

        return response()->json(['ok' => true, 'id' => $tip->id, 'message' => 'Conseil envoyé : il sera publié après relecture par Belyah.']);
    }

    public function destroy(Request $request, string $slug, int $id): JsonResponse
    {
        $o = $this->own($request, $slug);
        MarketplaceTip::where('organization_id', $o->id)->findOrFail($id)->delete();

        return response()->json(['ok' => true]);
    }
}
