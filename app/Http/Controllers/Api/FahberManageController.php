<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\BelyahBridgeController;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\CatalogItem;
use App\Models\Contact;
use App\Models\MarketplaceAccount;
use App\Models\MarketplaceDeal;
use App\Models\Organization;
use App\Models\Plan;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Services\DealSuggestions;
use App\Services\FahberAuth;
use App\Services\MarketplaceStats;
use App\Services\Occupation;
use App\Support\BelyahTags;
use App\Support\FahberUniverses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Espace « Gérer » de l'app Belyah : le gérant règle sa vitrine depuis son
 * téléphone, sans ClientlyX (profil, catalogue, horaires, bons plans, RDV à
 * confirmer, réponses aux clients, statistiques). Réservé aux comptes qui
 * possèdent l'entreprise (marketplace_account_organization).
 */
class FahberManageController extends Controller
{
    /** @return array{0: MarketplaceAccount, 1: Organization} */
    private function own(Request $request, string $slug): array
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $organization = $account->organizations()->where('slug', $slug)->first() ?? abort(403, 'Cette entreprise n’est pas dans votre profil.');

        return [$account, $organization];
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $store = $o->stores()->orderBy('id')->first();

        return response()->json([
            'business' => [
                'slug' => $o->slug, 'name' => $o->name, 'slogan' => $o->marketplace_slogan, 'color' => $o->marketplace_color, 'univers' => FahberUniverses::of($o), 'sector' => $o->sector, 'plan' => $o->plan ?? 'gratuit', 'whatsapp' => $store?->bookingPhone(), 'city' => $store?->city, 'card_url' => DigitalCard::where('organization_id', $o->id)->where('is_active', true)->orderBy('id')->first()?->publicUrl(), 'problem' => $o->marketplace_problem,
                // Catégories de la vitrine (filtres de l'annuaire Belyah).
                'tags' => BelyahTags::of($o), 'tag_catalog' => BelyahTags::catalog(),
                // Formations : le pro indique s'il forme et liste ses formations.
                'trainings' => self::trainingsOf($o),
                'description' => $o->marketplace_description, 'logo_url' => MarketplaceController::publicUrl($o->marketplace_logo),
                'listed' => (bool) $o->marketplace_listed,
                'located' => $store?->latitude !== null && $store?->longitude !== null,
            ],
            'hours' => $store?->bookingHours() ?? [],
            'items' => CatalogItem::where('organization_id', $o->id)->orderBy('name')->get()->map(fn (CatalogItem $i) => [
                'id' => $i->id, 'type' => $i->type, 'name' => $i->name, 'price' => $i->price !== null ? (int) $i->price : null,
                'duration_minutes' => $i->duration_minutes ? (int) $i->duration_minutes : null, 'active' => (bool) $i->active,
                'bookable' => (bool) $i->bookable_online, 'image_url' => MarketplaceController::publicUrl($i->image_path),
            ])->values(),
            'deals' => MarketplaceDeal::where('organization_id', $o->id)->where('ends_on', '>=', today()->toDateString())->orderBy('ends_on')->get()
                ->map(fn (MarketplaceDeal $d) => ['id' => $d->id, 'title' => $d->title, 'price' => $d->price, 'old_price' => $d->old_price, 'ends_on' => $d->ends_on->toDateString(),
                    'views' => (int) $d->views, 'opens' => (int) $d->opens, 'saves' => (int) $d->saves])->values(),
            'appointments' => Appointment::whereIn('store_id', $o->stores()->select('id'))->where('status', 'requested')->where('starts_at', '>=', now())
                ->with('customer:id,name,phone_e164')->orderBy('starts_at')->limit(30)->get()
                ->map(fn (Appointment $a) => ['id' => $a->id, 'service' => $a->service, 'starts_at' => $a->starts_at->format('Y-m-d\TH:i'), 'customer' => $a->customer?->name, 'phone' => $a->customer?->phone_e164])->values(),
            'plans' => MarketplaceController::plansOf($o),
            'conversations' => $this->conversations($o),
            'stats' => MarketplaceStats::forOrganization($o->id, 30),
        ]);
    }

    public function profile(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'slogan' => ['nullable', 'string', 'max:120'],
            'color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'problem' => ['nullable', 'string', 'max:600'],
            'description' => ['nullable', 'string', 'max:600'],
            'logo' => ['nullable', 'image', 'max:3072'],
        ]);
        $o->forceFill(['marketplace_color' => $data['color'] ?? null, 'marketplace_slogan' => $data['slogan'] ?? null, 'marketplace_problem' => $data['problem'] ?? null, 'marketplace_description' => $data['description'] ?? null]);
        if ($request->hasFile('logo')) {
            $old = $o->marketplace_logo;
            $o->marketplace_logo = $request->file('logo')->store("vitrines/{$o->id}", 'public');
            if ($old) {
                Storage::disk('public')->delete($old);
            }
        }
        $o->save();

        return response()->json(['ok' => true]);
    }

    /** Catégories de la vitrine : pour qui, spécialités, à domicile. */
    public function tags(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate(['tags' => ['present', 'array', 'max:20'], 'tags.*' => ['string', Rule::in(array_keys(BelyahTags::all()))]]);
        $o->forceFill(['marketplace_tags' => BelyahTags::clean($data['tags'])])->save();

        return response()->json(['ok' => true, 'tags' => BelyahTags::of($o)]);
    }

    /** Formations proposées : le pro forme-t-il, et lesquelles (métiers de son univers, ouverture de salon). */
    public function trainings(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'enabled' => ['required', 'boolean'],
            'items' => ['present', 'array', 'max:20'],
            'items.*.title' => ['required', 'string', 'max:120'],
            'items.*.kind' => ['nullable', Rule::in(['metier', 'ouverture'])],
            'items.*.duration' => ['nullable', 'string', 'max:60'],
            'items.*.price' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'items.*.level' => ['nullable', 'string', 'max:60'],
            'items.*.next_session' => ['nullable', 'string', 'max:60'],
            'items.*.description' => ['nullable', 'string', 'max:600'],
        ], ['items.*.title.required' => 'Indiquez le nom de chaque formation.']);
        $o->forceFill(['marketplace_trainings' => ['enabled' => $data['enabled'], 'items' => array_values($data['items'])]])->save();

        return response()->json(['ok' => true, 'trainings' => self::trainingsOf($o)]);
    }

    /** @return array{enabled: bool, items: list<array<string, mixed>>} */
    public static function trainingsOf(Organization $o): array
    {
        $t = $o->marketplace_trainings ?? [];

        return ['enabled' => (bool) ($t['enabled'] ?? false), 'items' => array_values($t['items'] ?? [])];
    }

    public function item(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'id' => ['nullable', 'integer', Rule::exists('catalog_items', 'id')->where('organization_id', $o->id)],
            'type' => ['required', Rule::in([CatalogItem::TYPE_SERVICE, CatalogItem::TYPE_PRODUCT])],
            'name' => ['required', 'string', 'max:120'],
            'price' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'duration_minutes' => ['nullable', 'integer', 'min:5', 'max:1440'],
            'active' => ['boolean'],
            'bookable' => ['boolean'],
            'photo' => ['nullable', 'image', 'max:3072'],
        ], ['name.required' => 'Indiquez le nom.']);
        $item = isset($data['id']) ? CatalogItem::find($data['id']) : new CatalogItem(['organization_id' => $o->id]);
        $item->fill([
            'type' => $data['type'], 'name' => $data['name'], 'price' => $data['price'] ?? null,
            'duration_minutes' => $data['type'] === CatalogItem::TYPE_SERVICE ? ($data['duration_minutes'] ?? null) : null,
            'active' => $data['active'] ?? true,
            'bookable_online' => $data['type'] === CatalogItem::TYPE_SERVICE && ($data['bookable'] ?? false),
        ]);
        $item->organization_id = $o->id;
        if ($request->hasFile('photo')) {
            if ($item->image_path) {
                Storage::disk('public')->delete($item->image_path);
            }
            $item->image_path = $request->file('photo')->store("vitrines/{$o->id}/catalogue", 'public');
        }
        $item->save();

        return response()->json(['ok' => true, 'id' => $item->id], isset($data['id']) ? 200 : 201);
    }

    public function hours(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'hours' => ['required', 'array'],
            'hours.*' => ['nullable', 'array'],
            'hours.*.open' => ['required_with:hours.*', 'date_format:H:i'],
            'hours.*.close' => ['required_with:hours.*', 'date_format:H:i'],
        ]);
        $hours = [];
        foreach (range(1, 7) as $day) {
            $h = $data['hours'][$day] ?? $data['hours'][(string) $day] ?? null;
            $hours[$day] = $h && $h['open'] < $h['close'] ? ['open' => $h['open'], 'close' => $h['close']] : null;
        }
        $o->stores()->orderBy('id')->firstOrFail()->forceFill(['booking_hours' => $hours])->save();

        return response()->json(['ok' => true]);
    }

    /** Nouvelle formule : séance à l'unité (prix unique), pack de séances, au mois, à l'année. */
    public function plan(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'period' => ['required', Rule::in(['once', 'sessions', 'month', 'year'])],
            'price' => ['required', 'integer', 'min:0', 'max:100000000'],
            'sessions_count' => ['nullable', 'required_if:period,sessions', 'integer', 'min:1', 'max:500'],
            'description' => ['nullable', 'string', 'max:300'],
        ], ['name.required' => 'Donnez un nom à la formule.', 'price.required' => 'Indiquez le prix.', 'sessions_count.required_if' => 'Indiquez le nombre de séances.']);
        if (! $o->hasModule('abonnements')) {
            $o->setModules([...($o->modules['enabled'] ?? []), 'abonnements']);
            $o->save();
        }
        Plan::create([...$data, 'organization_id' => $o->id, 'sessions_count' => $data['period'] === 'sessions' ? $data['sessions_count'] : null, 'active' => true]);

        return response()->json(['ok' => true], 201);
    }

    public function deletePlan(Request $request, string $slug, int $id): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        // Désactivée seulement : les abonnements en cours la gardent.
        Plan::where('organization_id', $o->id)->findOrFail($id)->update(['active' => false]);

        return response()->json(['ok' => true]);
    }

    public function deal(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:300'],
            'catalog_item_id' => ['nullable', 'integer', Rule::exists('catalog_items', 'id')->where('organization_id', $o->id)],
            'price' => ['nullable', 'integer', 'min:0'],
            'old_price' => ['nullable', 'integer', 'min:0', 'gt:price'],
            'ends_on' => ['required', 'date', 'after_or_equal:today', 'before_or_equal:'.today()->addDays(30)->toDateString()],
        ], ['title.required' => 'Donnez un titre au bon plan.', 'old_price.gt' => 'Le prix normal doit être plus élevé que le prix du bon plan.']);
        $deal = MarketplaceDeal::create([...$data, 'organization_id' => $o->id, 'starts_on' => today()]);

        return response()->json(['ok' => true, 'id' => $deal->id], 201);
    }

    /**
     * « Vérifier mon planning » : les demi-journées creuses des 7 prochains jours,
     * chacune avec un bon plan déjà rédigé (prestation réservable, -20 %),
     * que le gérant publie tel quel ou modifie.
     */
    public function quiet(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $offers = DealSuggestions::forOrganization($o);

        return response()->json(['periods' => $offers, 'agenda' => Occupation::applies($o)]);
    }

    public function deleteDeal(Request $request, string $slug, int $id): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        MarketplaceDeal::where('organization_id', $o->id)->whereKey($id)->delete();

        return response()->json(['ok' => true]);
    }

    /** RDV demandé en ligne : le gérant confirme ou refuse. */
    public function appointment(Request $request, string $slug, int $id): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate(['decision' => ['required', Rule::in(['confirm', 'decline'])]]);
        $appointment = Appointment::whereIn('store_id', $o->stores()->select('id'))->whereKey($id)->where('status', 'requested')->firstOrFail();
        $appointment->update(['status' => $data['decision'] === 'confirm' ? 'confirmed' : 'cancelled']);

        return response()->json(['ok' => true, 'status' => $appointment->status]);
    }

    /** Fil d'une discussion avec un client de l'app. */
    public function conversation(Request $request, string $slug, int $accountId): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $client = MarketplaceAccount::findOrFail($accountId);
        $messages = DB::table('marketplace_messages')->where('organization_id', $o->id)->where('marketplace_account_id', $client->id)
            ->orderByDesc('id')->limit(100)->get(['id', 'direction', 'origin', 'body', 'created_at'])->reverse()->values()
            ->map(fn ($m) => ['id' => $m->id, 'direction' => $m->direction, 'origin' => $m->origin, 'body' => $m->body, 'at' => substr((string) $m->created_at, 0, 16)]);
        abort_if($messages->isEmpty(), 404);

        return response()->json(['client' => ['id' => $client->id, 'name' => $client->name, 'phone' => $client->phone], 'messages' => $messages]);
    }

    /** Réponse de l'équipe : elle apparaît dans la discussion du client. */
    /**
     * « Gérer mon activité » : lien à usage unique (2 min) vers Belyah Pro.
     * Sans accès choisi : page « Créer mon accès » ; sinon page de connexion.
     */
    public function bridge(Request $request, string $slug): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $owner = $o->users()->whereHas('role', fn ($q) => $q->where('name', 'Super administrateur'))->orderBy('id')->first()
            ?? $o->users()->orderBy('id')->first()
            ?? abort(404, 'Aucun accès au logiciel pour cette entreprise.');

        $token = Str::random(48);
        Cache::put(BelyahBridgeController::CACHE_PREFIX.hash('sha256', $token), $owner->id, now()->addMinutes(BelyahBridgeController::MINUTES));

        return response()->json(['url' => route('belyah.bridge', $token), 'has_access' => $owner->hasLoginAccess()]);
    }

    public function reply(Request $request, string $slug, int $accountId): JsonResponse
    {
        [, $o] = $this->own($request, $slug);
        $data = $request->validate(['body' => ['required', 'string', 'max:2000']], ['body.required' => 'Écrivez votre réponse.']);
        $last = DB::table('marketplace_messages')->where('organization_id', $o->id)->where('marketplace_account_id', $accountId)->latest('id')->first() ?? abort(404);
        DB::table('marketplace_messages')->insert([
            'marketplace_account_id' => $accountId, 'organization_id' => $o->id, 'store_id' => $last->store_id, 'contact_id' => $last->contact_id,
            'direction' => 'out', 'origin' => 'team', 'body' => trim($data['body']), 'created_at' => now(), 'updated_at' => now(),
        ]);
        // Le gérant a répondu lui-même : l'assistant se tait 2 h sur cette discussion.
        if ($last->contact_id) {
            Contact::find($last->contact_id)?->pauseBotForHuman();
        }

        return response()->json(['ok' => true], 201);
    }

    private function conversations(Organization $o): array
    {
        $last = DB::table('marketplace_messages')->where('organization_id', $o->id)
            ->selectRaw('marketplace_account_id, max(id) as last_id')->groupBy('marketplace_account_id');

        return DB::table('marketplace_messages as m')->joinSub($last, 'l', 'l.last_id', '=', 'm.id')
            ->join('marketplace_accounts as a', 'a.id', '=', 'm.marketplace_account_id')
            ->orderByDesc('m.id')->limit(30)->get(['a.id', 'a.name', 'm.body', 'm.direction', 'm.origin', 'm.created_at'])
            ->map(fn ($r) => ['account_id' => $r->id, 'name' => $r->name, 'last' => mb_substr($r->body, 0, 100), 'from_client' => $r->direction === 'in', 'at' => substr((string) $r->created_at, 0, 16)])
            ->all();
    }
}
