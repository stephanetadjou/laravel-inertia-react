<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\BookingController;
use App\Http\Controllers\Controller;
use App\Http\Controllers\OfferController;
use App\Jobs\AlertFahberManagerJob;
use App\Models\Appointment;
use App\Models\BookableResource;
use App\Models\CatalogItem;
use App\Models\Contact;
use App\Models\GroupClass;
use App\Models\MarketplaceAccount;
use App\Models\MarketplaceClaim;
use App\Models\MarketplaceDeal;
use App\Models\MarketplaceEvent;
use App\Models\MarketplaceSession;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Store;
use App\Models\Task;
use App\Models\User;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Services\FahberAuth;
use App\Services\FahberChat;
use App\Services\FahberRelay;
use App\Services\FahberRequests;
use App\Services\MarketplaceClaims;
use App\Services\MarketplaceSearchAi;
use App\Services\MarketplaceSignup;
use App\Services\MarketplaceStats;
use App\Services\PhoneNormalizer;
use App\Support\BelyahTags;
use App\Support\BrandContext;
use App\Support\FahberUniverses;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * API publique de Belyah, la marketplace des entreprises ClientlyX
 * (front Next.js, connectlyx). Seules les entreprises qui ont
 * choisi d'y apparaître (organizations.marketplace_listed, Paramètres › Ma
 * page en ligne) et qui ne sont pas suspendues sont visibles.
 *
 * La prise de rendez-vous se fait sur la page /rdv de l'entreprise
 * (?utm_source=connectlyx : fiche créée avec la source « marketplace ») ; une demande de contact crée la
 * fiche client (source « Belyah ») et une tâche dans « À faire ».
 */
class MarketplaceController extends Controller
{
    /** Entreprises visibles sur Belyah. */
    private function listed(): Builder
    {
        return FahberUniverses::scope(Organization::query()
            ->where('marketplace_listed', true)
            ->where(fn ($q) => $q->whereNull('status')->orWhere('status', '!=', Organization::STATUS_SUSPENDED)));
    }

    private function find(string $slug): Organization
    {
        return $this->listed()->where('slug', $slug)->first() ?? throw new NotFoundHttpException('Entreprise introuvable.');
    }

    /** Recherche en langage courant : filtres de la page de recherche et phrase de réponse. */
    public function ask(Request $request, MarketplaceSearchAi $ai): JsonResponse
    {
        $data = $request->validate(['q' => ['required', 'string', 'min:2', 'max:300']], ['q.required' => 'Écrivez ce que vous cherchez.']);

        return response()->json($ai->ask($data['q']));
    }

    /** Liste filtrée (pays, ville, secteur, recherche) et compteurs des filtres. */
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'country' => ['nullable', 'string', 'size:2'],
            'city' => ['nullable', 'string', 'max:80'],
            'sector' => ['nullable', 'string', 'max:40'],
            'q' => ['nullable', 'string', 'max:80'],
        ]);

        $all = $this->listed()->with(['stores' => fn ($q) => $q->orderBy('name')])->orderBy('name')->get()->map(fn (Organization $o) => $this->summary($o))
            // Espace pub : les entreprises « À la une » passent en premier.
            ->sortByDesc('featured')->values();
        $q = mb_strtolower(trim((string) ($data['q'] ?? '')));
        $matches = fn (array $b, array $except = []) => (in_array('country', $except, true) || empty($data['country']) || $b['country'] === strtoupper($data['country']))
            && (in_array('city', $except, true) || empty($data['city']) || in_array(mb_strtolower($data['city']), array_map('mb_strtolower', $b['cities']), true))
            && (in_array('sector', $except, true) || empty($data['sector']) || $b['univers'] === FahberUniverses::key($data['sector']))
            && ($q === '' || str_contains(mb_strtolower($b['name'].' '.$b['description'].' '.$b['sector_label'].' '.implode(' ', $b['cities']).' '.implode(' ', $b['keywords']).' '.implode(' ', array_map(fn ($t) => BelyahTags::all()[$t]['label'] ?? '', $b['tags']))), $q));

        $count = fn (string $facet, callable $values) => $all->filter(fn ($b) => $matches($b, [$facet]))
            ->flatMap(fn ($b) => (array) $values($b))->filter()->countBy()->sortKeys()
            ->map(fn ($n, $key) => ['value' => $key, 'count' => $n])->values();

        return response()->json([
            'businesses' => $all->filter(fn ($b) => $matches($b))->map(function ($b) use ($q) {
                // Carte de la liste : 3 services, ceux qui répondent à la recherche d'abord.
                $services = collect($b['all_services']);
                $hits = $q === '' ? collect() : $services->filter(fn ($s) => str_contains(mb_strtolower($s['name']), $q));
                // Vitrine à revendiquer : prestations types non publiées (le pro les confirmera).
                $b['services'] = $b['unclaimed'] ? [] : $hits->merge($services->diffKeys($hits))->take(3)->values()->all();
                $b['services_matched'] = $hits->count();

                return collect($b)->except(['keywords', 'all_services', 'unclaimed'])->all();
            })->values(),
            // Compteur de l'accueil : visites du jour.
            'visits_today' => MarketplaceStats::visitsToday(),
            'filters' => [
                'countries' => $count('country', fn ($b) => $b['country'])->map(fn ($c) => [...$c, 'label' => Organization::COUNTRIES[$c['value']] ?? $c['value']]),
                'cities' => $count('city', fn ($b) => $b['cities'])->map(fn ($c) => [...$c, 'label' => $c['value']]),
                // Catégories présentes dans l'annuaire, avec leur groupe (pour qui, coiffure, ongles…).
                'tags' => $count('tags', fn ($b) => $b['tags'])->map(fn ($c) => [...$c, ...(BelyahTags::all()[$c['value']] ?? ['label' => $c['value'], 'icon' => '', 'group' => ''])])->values(),
                'tag_groups' => collect(BelyahTags::GROUPS)->map(fn ($g, $k) => ['key' => $k, 'label' => $g[0]])->values(),
                'sectors' => $count('sector', fn ($b) => $b['univers'])->map(fn ($c) => [...$c, 'label' => FahberUniverses::label($c['value']), 'icon' => FahberUniverses::ALL[$c['value']]['icon'] ?? '✨']),
            ],
        ]);
    }

    /**
     * Pages lisibles par Google et les assistants IA, générées au déploiement du site :
     * toutes les vitrines publiées avec leurs prestations, prix, horaires et ville.
     */
    public function seo(): JsonResponse
    {
        $businesses = $this->listed()->with(['stores' => fn ($q) => $q->orderBy('name')])->orderBy('name')->get()->map(function (Organization $o) {
            $store = $o->stores->first();

            return [
                ...collect($this->summary($o))->only(['slug', 'name', 'univers', 'sector_label', 'country', 'cities', 'district', 'description', 'slogan', 'logo_url', 'cover_url', 'price_from', 'bookable', 'point', 'keywords'])->all(),
                'activity' => $o->activity,
                'updated_at' => $o->updated_at?->toDateString(),
                'hours' => $store ? collect($store->bookingHours())->map(fn ($h, $day) => ['day' => (int) $day, 'label' => GroupClass::WEEKDAYS[$day] ?? '', 'open' => $h['open'] ?? null, 'close' => $h['close'] ?? null])->filter(fn ($h) => $h['open'] !== null)->values() : [],
                'services' => CatalogItem::where('organization_id', $o->id)->where('active', true)->where('type', CatalogItem::TYPE_SERVICE)->orderBy('name')->limit(40)->get()
                    ->map(fn (CatalogItem $i) => ['name' => $i->name, 'price' => $i->price !== null ? (int) $i->price : null, 'duration_minutes' => $i->duration_minutes ? (int) $i->duration_minutes : null])->values(),
            ];
        })->values();

        return response()->json(['businesses' => $businesses]);
    }

    /** Chiffres publics du site pro : vitrines en ligne, rendez-vous pris, villes. */
    public function stats(): JsonResponse
    {
        $ids = $this->listed()->pluck('id');
        $cities = Store::whereIn('organization_id', $ids)->whereNotNull('city')->pluck('city')->map(fn ($c) => mb_strtolower(trim((string) $c)))->filter()->unique()->count();

        return response()->json([
            'pros' => $ids->count(),
            'appointments' => Appointment::whereIn('store_id', Store::whereIn('organization_id', $ids)->select('id'))->count(),
            'cities' => $cities,
        ]);
    }

    /** Fiche d'une entreprise : établissements, prestations, produits, réservation. */
    public function show(string $slug): JsonResponse
    {
        $organization = $this->find($slug);
        $organization->load(['stores' => fn ($q) => $q->orderBy('name')]);
        $booking = app(BookingController::class);
        $bookable = $this->bookable($organization);
        $catalog = CatalogItem::where('organization_id', $organization->id)->where('active', true)
            ->with(['category:id,name', 'stores:id'])->orderBy('name')->get();
        $bookableIds = $bookable ? $booking->services($organization)->pluck('id')->all() : [];

        return response()->json([
            ...collect($this->summary($organization))->except(['keywords', 'all_services'])->all(),
            'problem' => $organization->marketplace_problem,
            // Mini-site sans le menu Belyah (/v/) : offres payantes seulement ; « Propulsé par Belyah » selon l'offre.
            'mini_site' => $organization->pack() !== 'gratuit',
            'trainings' => FahberManageController::trainingsOf($organization)['enabled'] ? FahberManageController::trainingsOf($organization)['items'] : [],
            'mini_branding' => (bool) config('nentix.packs.'.$organization->pack().'.card_branding', true),
            'events' => MarketplaceEvent::upcoming()->where('organization_id', $organization->id)->withSum('registrations', 'seats')->orderBy('starts_at')->limit(10)->get()->each->setRelation('organization', $organization)->map->toPublic()->values(),
            'deals' => MarketplaceDeal::active()->where('organization_id', $organization->id)->with('catalogItem:id,name,image_path')->orderBy('ends_on')->get()->map->toPublic()->values(),
            'website' => $organization->marketplace_website,
            // Formules (module abonnements) : séance, pack, mois, année.
            'plans' => $organization->hasModule('abonnements') ? self::plansOf($organization) : [],
            // Numéro Belyah : l'assistant IA de la vitrine répond et réserve pour l'entreprise.
            'assistant_number' => MarketplaceClaims::isUnclaimed($organization) ? null : FahberRelay::number(),
            // À revendiquer : bandeau « Êtes-vous ce professionnel ? » ; demande déjà envoyée et en cours de vérification.
            'views' => MarketplaceStats::views()[$organization->id] ?? 0,
            'claim' => MarketplaceClaims::isUnclaimed($organization) ? [
                'pending' => MarketplaceClaim::where('organization_id', $organization->id)->where('status', 'pending')->exists(),
                'roles' => MarketplaceClaim::ROLES,
            ] : null,
            'stores' => $organization->stores->map(fn (Store $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'city' => $s->city,
                'lat' => $s->latitude !== null ? (float) $s->latitude : null,
                'lng' => $s->longitude !== null ? (float) $s->longitude : null,
                'whatsapp' => $s->bookingPhone(),
                'bookable' => $bookable && array_filter($s->bookingHours()) !== [],
                // Horaires d'ouverture (lundi = 1) et pause quotidienne.
                'hours' => collect($s->bookingHours())->map(fn ($h, $day) => ['day' => $day, 'label' => GroupClass::WEEKDAYS[$day], 'open' => $h['open'] ?? null, 'close' => $h['close'] ?? null])->values(),
                'break' => $s->bookingBreak(),
            ])->values(),
            'services' => $catalog->where('type', CatalogItem::TYPE_SERVICE)->map(fn (CatalogItem $i) => [
                'id' => $i->id,
                'name' => $i->name,
                'category' => $i->category?->name,
                'image_url' => self::publicUrl($i->image_path),
                // Vitrine à revendiquer : prestations types sans prix (« Sur devis »).
                'price' => $i->price !== null && ! (MarketplaceClaims::isUnclaimed($organization) && (int) $i->price === 0) ? (int) $i->price : null,
                'duration_minutes' => $i->duration_minutes ? (int) $i->duration_minutes : null,
                'bookable' => in_array($i->id, $bookableIds, true),
                'store_ids' => $i->stores->pluck('id')->values(),
            ])->values(),
            // Séances : cours collectifs de la semaine (module Séances de groupe), places restantes.
            'classes' => $organization->hasModule('seances_groupe') ? GroupClass::where('organization_id', $organization->id)->where('active', true)
                ->where(fn ($q) => $q->whereNull('ends_on')->orWhere('ends_on', '>=', today()->toDateString()))
                ->with(['store:id,name', 'catalogItem:id,price'])->withCount('activeEnrollments')
                ->orderBy('weekday')->orderBy('start_time')->get()
                ->map(fn (GroupClass $c) => [
                    'id' => $c->id,
                    'name' => $c->name,
                    'day' => (int) $c->weekday,
                    'day_label' => GroupClass::WEEKDAYS[$c->weekday] ?? '',
                    'start' => substr((string) $c->start_time, 0, 5),
                    'end' => substr((string) $c->end_time, 0, 5),
                    'store' => $c->store?->name,
                    'price' => $c->catalogItem?->price !== null ? (int) $c->catalogItem->price : null,
                    'places_left' => $c->capacity ? max(0, (int) $c->capacity - (int) $c->active_enrollments_count) : null,
                ])->values() : [],
            // Flotte (location et vente de véhicules) : véhicules disponibles ou à vendre.
            'vehicles' => BookableResource::where('organization_id', $organization->id)->where('kind', 'vehicule')->where('active', true)
                ->whereIn('status', ['available', 'for_sale'])->with('store:id,city')->orderByDesc('price_day')->limit(30)->get()
                ->map(fn (BookableResource $v) => [
                    'id' => $v->id,
                    'name' => $v->name,
                    'category' => BookableResource::CATEGORIES[$v->category] ?? null,
                    'city' => $v->store?->city,
                    'price_day' => $v->price_day ? (int) $v->price_day : null,
                    'sale_price' => $v->status === 'for_sale' && $v->sale_price ? (int) $v->sale_price : null,
                    'image_url' => is_array($v->photos) && is_string($v->photos[0] ?? null) ? self::publicUrl($v->photos[0]) : null,
                ])->values(),
            'products' => $catalog->where('type', CatalogItem::TYPE_PRODUCT)->whereNotNull('price')->take(30)->map(fn (CatalogItem $i) => [
                'id' => $i->id,
                'name' => $i->name,
                'category' => $i->category?->name,
                'image_url' => self::publicUrl($i->image_path),
                'price' => (int) $i->price,
            ])->values(),
            // Réservation : la page /rdv de l'entreprise (mêmes règles, même verrou), source « marketplace ».
            'booking' => $bookable ? [
                'url' => route('booking.show', $organization->slug).'?utm_source=connectlyx',
                'welcome' => $organization->bookingSettings()['welcome'] ?? null,
            ] : null,
        ]);
    }

    /** Bons plans du jour de toutes les entreprises visibles (accueil), filtrables par pays, ville, activité. */
    public function deals(Request $request): JsonResponse
    {
        $data = $request->validate(['country' => ['nullable', 'string', 'size:2'], 'city' => ['nullable', 'string', 'max:80'], 'sector' => ['nullable', 'string', 'max:40']]);

        $deals = MarketplaceDeal::active()
            ->whereIn('organization_id', $this->listed()->select('id'))
            ->with(['catalogItem:id,name,image_path', 'organization.stores:id,organization_id,city'])
            ->orderBy('ends_on')->limit(60)->get()
            ->filter(fn (MarketplaceDeal $d) => (empty($data['country']) || ($d->organization->country ?: 'GA') === strtoupper($data['country']))
                && (empty($data['sector']) || FahberUniverses::of($d->organization) === FahberUniverses::key($data['sector']))
                && (empty($data['city']) || $d->organization->stores->contains(fn ($s) => mb_strtolower((string) $s->city) === mb_strtolower($data['city']))))
            ->map(fn (MarketplaceDeal $d) => [
                ...$d->toPublic(),
                'business' => [
                    'slug' => $d->organization->slug,
                    'name' => $d->organization->name,
                    'sector' => $d->organization->sector ?? 'autre',
                    'univers' => FahberUniverses::of($d->organization),
                    'sector_label' => $this->labelOf($d->organization),
                    'city' => $d->organization->stores->pluck('city')->filter()->first(),
                    'logo_url' => self::publicUrl($d->organization->marketplace_logo),
                ],
            ])->values();

        return response()->json(['deals' => $deals]);
    }

    /**
     * Fil d'accueil : services sponsorisés et bons plans d'abord (un sponsorisé
     * en 2e place puis un sur cinq), ensuite les services des entreprises. Réponse mise en cache 60 s : l'accueil est la page
     * la plus vue.
     */
    public function feed(Request $request): JsonResponse
    {
        $data = $request->validate(['country' => ['nullable', 'string', 'size:2'], 'city' => ['nullable', 'string', 'max:80']]);
        $key = 'marketplace.feed.'.md5(json_encode([$data['country'] ?? '', mb_strtolower($data['city'] ?? '')]));

        $items = Cache::remember($key, 60, function () use ($data) {
            $orgs = $this->listed()->with('stores:id,organization_id,city,latitude,longitude')->get()
                ->filter(fn (Organization $o) => (empty($data['country']) || ($o->country ?: 'GA') === strtoupper($data['country']))
                    && (empty($data['city']) || $o->stores->contains(fn ($s) => mb_strtolower((string) $s->city) === mb_strtolower($data['city']))))
                ->keyBy('id');
            $who = fn (Organization $o) => [
                'slug' => $o->slug, 'name' => $o->name, 'sector_label' => $this->labelOf($o), 'univers' => FahberUniverses::of($o),
                'city' => $o->stores->pluck('city')->filter()->first(), 'logo_url' => self::publicUrl($o->marketplace_logo),
                'point' => $this->point($o->stores),
            ];
            $featured = fn (Organization $o) => $o->marketplace_featured_until !== null && $o->marketplace_featured_until->gte(today());

            $deals = MarketplaceDeal::active()->whereIn('organization_id', $orgs->keys())->with('catalogItem:id,name,image_path')
                ->orderBy('ends_on')->limit(40)->get();
            $sponsored = collect();
            $plans = collect();
            foreach ($deals as $d) {
                $o = $orgs[$d->organization_id];
                $item = ['kind' => $featured($o) ? 'sponsored' : 'deal', 'id' => 'd'.$d->id, 'title' => $d->title, 'text' => $d->description,
                    'price' => $d->price, 'old_price' => $d->old_price, 'ends_on' => $d->ends_on->toDateString(),
                    'image_url' => self::publicUrl($d->catalogItem?->image_path), 'business' => $who($o)];
                $featured($o) ? $sponsored->push($item) : $plans->push($item);
            }
            // Entreprise à la une sans bon plan : un de ses services est sponsorisé (photo et prix), sinon sa vitrine.
            foreach ($orgs->filter($featured)->reject(fn ($o) => $sponsored->contains(fn ($i) => $i['business']['slug'] === $o->slug)) as $o) {
                $service = CatalogItem::where('organization_id', $o->id)->where('active', true)
                    ->orderByRaw('case when image_path is null then 1 else 0 end')->orderByDesc('price')->first();
                $sponsored->push($service
                    ? ['kind' => 'sponsored', 'id' => 's'.$service->id, 'title' => $service->name, 'text' => $o->marketplace_slogan ?: Str::limit((string) $o->marketplace_description, 140),
                        'price' => $service->price !== null ? (int) $service->price : null, 'old_price' => null, 'ends_on' => null,
                        'image_url' => self::publicUrl($service->image_path ?: $o->marketplace_logo), 'item_id' => $service->id, 'business' => $who($o)]
                    : ['kind' => 'sponsored', 'id' => 'o'.$o->id, 'title' => $o->marketplace_slogan ?: $o->name, 'text' => Str::limit((string) $o->marketplace_description, 140),
                        'price' => null, 'old_price' => null, 'ends_on' => null, 'image_url' => self::publicUrl($o->marketplace_logo), 'business' => $who($o)]);
            }

            // Mise en avant : un sponsorisé en 2e place, puis un toutes les 5 cartes.
            $first = collect();
            $plans = $plans->values();
            $sponsored = $sponsored->values();
            while ($plans->isNotEmpty() || $sponsored->isNotEmpty()) {
                $slot = $first->count();
                $wantSponsor = $slot === 1 || ($slot > 1 && ($slot - 1) % 5 === 0);
                $first->push(($wantSponsor && $sponsored->isNotEmpty()) || $plans->isEmpty() ? $sponsored->shift() : $plans->shift());
            }

            // Ensuite les services des entreprises (photo d'abord), trois au plus par entreprise.
            $offers = CatalogItem::whereIn('organization_id', $orgs->keys())->where('active', true)
                ->whereNotIn('id', $first->pluck('item_id')->filter()->all())
                ->orderByRaw('case when image_path is null then 1 else 0 end')->latest('id')->limit(120)->get()
                ->groupBy('organization_id')->flatMap(fn ($items) => $items->take(3))
                ->sortBy(fn (CatalogItem $c) => $c->image_path === null ? 1 : 0)->take(24)
                ->map(fn (CatalogItem $c) => ['kind' => 'offer', 'id' => 'c'.$c->id, 'title' => $c->name, 'text' => null,
                    'price' => $c->price !== null ? (int) $c->price : null, 'old_price' => null, 'ends_on' => null,
                    'image_url' => self::publicUrl($c->image_path), 'item_id' => $c->id, 'business' => $who($orgs[$c->organization_id])])->values();

            // Plus d'annonces ni d'événements dans le fil (29/11/2026) : services, bons plans et services sponsorisés.
            return $first->merge($offers)->values()->all();
        });

        return response()->json(['items' => $items, 'visits_today' => MarketplaceStats::visitsToday()])
            ->header('Cache-Control', 'public, max-age=60');
    }

    /** Connexion : envoie un code WhatsApp au numéro. */
    public function sendCode(Request $request, FahberAuth $auth): JsonResponse
    {
        $data = $request->validate(['phone' => ['required', 'string', 'max:30'], 'name' => ['nullable', 'string', 'max:120'], 'site_web' => ['nullable', 'max:0']], ['phone.required' => 'Indiquez votre numéro WhatsApp.']);
        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);

        // Code non exigé : compte ouvert tout de suite, sans étape de code.
        if (! FahberAuth::otpRequired()) {
            [$account, $token] = $auth->signInWithoutCode($phone, $data['name'] ?? null);

            return response()->json(['sent' => false, 'phone' => $phone, 'token' => $token, 'account' => $this->accountPayload($account)]);
        }

        $code = $auth->sendCode($phone);

        return response()->json(array_filter([
            'sent' => true,
            'phone' => $phone,
            'known' => MarketplaceAccount::where('phone', $phone)->exists(),
            'expires_in' => FahberAuth::CODE_MINUTES * 60,
            // Simulation locale seulement (WHATSAPP_DRIVER=log, jamais en production).
            'debug_code' => $code,
        ], fn ($v) => $v !== null));
    }

    /** Connexion : vérifie le code et renvoie le jeton de session et le compte. */
    public function verifyCode(Request $request, FahberAuth $auth): JsonResponse
    {
        $data = $request->validate([
            'phone' => ['required', 'string', 'max:30'],
            'code' => ['required', 'digits:'.FahberAuth::CODE_LENGTH],
            'name' => ['nullable', 'string', 'max:120'],
        ], ['code.required' => 'Entrez le code reçu.', 'code.digits' => 'Le code a '.FahberAuth::CODE_LENGTH.' chiffres.']);
        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => 'Numéro invalide.']);
        [$account, $token] = $auth->verify($phone, $data['code'], $data['name'] ?? null);

        return response()->json(['token' => $token, 'account' => $this->accountPayload($account)]);
    }

    /** Mon compte : nom, numéro et entreprises (pages). */
    public function me(Request $request): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');

        return response()->json(['account' => $this->accountPayload($account)]);
    }

    public function logout(Request $request): JsonResponse
    {
        if ($token = $request->bearerToken()) {
            MarketplaceSession::where('token_hash', hash('sha256', $token))->delete();
        }

        return response()->json(['ok' => true]);
    }

    private function accountPayload(MarketplaceAccount $account): array
    {
        return [
            'name' => $account->name,
            'phone' => $account->phone,
            'businesses' => $account->organizations()->with('stores:id,organization_id,city')->orderBy('name')->get()->map(fn (Organization $o) => [
                'slug' => $o->slug,
                'name' => $o->name,
                'sector_label' => $this->labelOf($o),
                'city' => $o->stores->pluck('city')->filter()->first(),
                'logo_url' => self::publicUrl($o->marketplace_logo),
                'listed' => (bool) $o->marketplace_listed,
                'role' => $o->pivot->role,
                // Abonné (offre payante) : « Gérer » ouvre directement le logiciel.
                'subscribed' => filled($o->plan) && $o->plan !== 'gratuit',
            ])->values(),
            // Vitrines par numéro WhatsApp (3 par défaut, levée dans /admin).
            'business_limit' => $account->businessLimit(),
            'can_create_business' => $account->canCreateBusiness(),
            // Un seul essai de Belyah Pro par compte (toutes vitrines confondues).
            'trial_available' => ($first = $account->organizations()->first()) === null || ! OfferController::hadTrial($first),
        ];
    }

    /** Créneaux libres d'une entreprise (mêmes règles que la page /rdv). */
    public function slots(Request $request, string $slug): JsonResponse
    {
        return app(BookingController::class)->slots($request, $this->find($slug));
    }

    /**
     * Réservation dans Belyah : même moteur et même verrou que /rdv. Compte
     * connecté = son nom et son numéro vérifié. Le gérant est prévenu sur
     * WhatsApp par le numéro de la plateforme.
     */
    public function book(Request $request, string $slug): JsonResponse
    {
        $organization = $this->find($slug);
        abort_unless($this->bookable($organization), 404, 'Réservation en ligne fermée.');
        if ($account = FahberAuth::account($request)) {
            $request->merge(['phone' => $account->phone, 'name' => $request->input('name') ?: $account->name]);
        }

        $appointment = app(BookingController::class)->book($request, $organization, 'connectlyx');
        $appointment->loadMissing('store:id,name,city');
        $customer = $appointment->customer;
        AlertFahberManagerJob::dispatch($appointment->store_id, 'Nouveau RDV via Belyah : '.$appointment->service.' le '.$appointment->starts_at->locale('fr')->isoFormat('ddd D MMM [à] HH[h]mm'), (string) ($customer?->name ?? $request->input('name')), (string) $customer?->phone_e164);

        return response()->json(['appointment' => $this->appointmentPayload($appointment, $organization)], 201);
    }

    /** Mes RDV : rendez-vous à venir et passés du numéro du compte, dans toutes les entreprises. */
    public function myAppointments(Request $request): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $appointments = Appointment::whereHas('customer', fn ($q) => $q->where('phone_e164', $account->phone))
            ->where('starts_at', '>=', now()->subDays(60))
            ->with(['store:id,name,city,organization_id', 'store.organization:id,name,slug,marketplace_logo'])
            ->orderBy('starts_at')->limit(50)->get();

        return response()->json(['appointments' => $appointments->map(fn (Appointment $a) => $this->appointmentPayload($a, $a->store->organization))->values()]);
    }

    /** Annulation par le client (jeton du RDV), si l'entreprise l'autorise encore. */
    public function cancelAppointment(Request $request, string $token): JsonResponse
    {
        $appointment = Appointment::where('cancel_token', $token)->firstOrFail();
        abort_unless(in_array($appointment->status, Appointment::OPEN_STATUSES, true) && $appointment->starts_at->isFuture(), 422, 'Ce rendez-vous ne peut plus être annulé.');
        $appointment->update(['status' => 'cancelled', 'client_response' => 'cancel', 'client_response_at' => now()]);
        AlertFahberManagerJob::dispatch($appointment->store_id, 'RDV annulé par le client : '.$appointment->service.' le '.$appointment->starts_at->locale('fr')->isoFormat('ddd D MMM [à] HH[h]mm'), (string) $appointment->customer?->name, (string) $appointment->customer?->phone_e164);

        return response()->json(['ok' => true]);
    }

    private function appointmentPayload(Appointment $a, ?Organization $o): array
    {
        return [
            'id' => $a->id,
            'service' => $a->service,
            'starts_at' => $a->starts_at->format('Y-m-d\TH:i'),
            'duration_minutes' => (int) $a->duration_minutes,
            'status' => $a->status,
            'price' => (int) $a->items()->sum('price') ?: null,
            'store' => ['name' => $a->store?->name, 'city' => $a->store?->city],
            'business' => $o ? ['slug' => $o->slug, 'name' => $o->name, 'logo_url' => self::publicUrl($o->marketplace_logo)] : null,
            'cancel_token' => $a->cancel_token,
            'cancellable' => in_array($a->status, Appointment::OPEN_STATUSES, true) && $a->starts_at->isFuture(),
        ];
    }

    /** Mes discussions : une ligne par entreprise, dernier message en tête. */
    public function conversations(Request $request): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $last = DB::table('marketplace_messages')->where('marketplace_account_id', $account->id)
            ->selectRaw('organization_id, max(id) as last_id')->groupBy('organization_id');
        $rows = DB::table('marketplace_messages as m')->joinSub($last, 'l', 'l.last_id', '=', 'm.id')
            ->orderByDesc('m.id')->limit(50)->get(['m.organization_id', 'm.body', 'm.direction', 'm.origin', 'm.created_at']);
        $orgs = Organization::whereIn('id', $rows->pluck('organization_id'))->get()->keyBy('id');

        return response()->json(['conversations' => $rows->filter(fn ($r) => isset($orgs[$r->organization_id]))->map(fn ($r) => [
            'business' => ['slug' => $orgs[$r->organization_id]->slug, 'name' => $orgs[$r->organization_id]->name, 'logo_url' => self::publicUrl($orgs[$r->organization_id]->marketplace_logo)],
            'last' => ['body' => mb_substr($r->body, 0, 120), 'direction' => $r->direction, 'origin' => $r->origin, 'at' => substr((string) $r->created_at, 0, 16)],
        ])->values()]);
    }

    /** Fil de la discussion avec une entreprise. */
    public function messages(Request $request, string $slug): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $organization = $this->find($slug);
        $messages = DB::table('marketplace_messages')->where('marketplace_account_id', $account->id)->where('organization_id', $organization->id)
            ->orderByDesc('id')->limit(100)->get(['id', 'direction', 'origin', 'body', 'created_at'])->reverse()->values()
            ->map(fn ($m) => ['id' => $m->id, 'direction' => $m->direction, 'origin' => $m->origin, 'body' => $m->body, 'at' => substr((string) $m->created_at, 0, 16)]);

        return response()->json(['business' => ['slug' => $organization->slug, 'name' => $organization->name, 'logo_url' => self::publicUrl($organization->marketplace_logo), 'bookable' => $this->bookable($organization)], 'messages' => $messages]);
    }

    /** Envoi d'un message : l'assistant de l'entreprise répond aussitôt, sinon l'équipe est prévenue. */
    public function sendMessage(Request $request, string $slug, FahberChat $chat): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $data = $request->validate(['body' => ['required', 'string', 'max:2000']], ['body.required' => 'Écrivez votre message.']);

        return response()->json(['messages' => $chat->send($account, $this->find($slug), trim($data['body']))], 201);
    }

    /** Annonces publiques des habitants (numéros jamais affichés). */
    public function requests(Request $request): JsonResponse
    {
        $data = $request->validate(['kind' => ['nullable', Rule::in(['demande', 'offre'])], 'category' => ['nullable', 'string', 'max:30'], 'city' => ['nullable', 'string', 'max:80']]);
        $rows = DB::table('marketplace_requests as r')->join('marketplace_accounts as a', 'a.id', '=', 'r.marketplace_account_id')
            ->where('r.status', 'open')->where('r.expires_at', '>', now())
            ->when($data['kind'] ?? null, fn ($q, $v) => $q->where('r.kind', $v))
            ->when($data['category'] ?? null, fn ($q, $v) => $q->where('r.category', $v))
            ->when($data['city'] ?? null, fn ($q, $v) => $q->whereRaw('lower(r.city) = ?', [mb_strtolower($v)]))
            ->orderByDesc('r.urgent')->orderByDesc('r.id')->limit(60)
            ->get(['r.*', 'a.name as author']);
        $replies = DB::table('marketplace_request_replies')->whereIn('marketplace_request_id', $rows->pluck('id'))
            ->selectRaw('marketplace_request_id, count(*) as n')->groupBy('marketplace_request_id')->pluck('n', 'marketplace_request_id');

        return response()->json(['requests' => $rows->map(fn ($r) => $this->requestPayload($r) + ['replies_count' => (int) ($replies[$r->id] ?? 0)])->values(),
            'categories' => collect(FahberRequests::CATEGORIES)->map(fn ($c, $k) => ['value' => $k, 'label' => $c[0]])->values()]);
    }

    /** Publier une annonce (compte connecté) : WhatsApp « annonce publiée » avec le nombre de profils. */
    public function storeRequest(Request $request, FahberRequests $requests): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $data = $request->validate([
            'kind' => ['nullable', Rule::in(['demande', 'offre'])],
            'category' => ['required', Rule::in(array_keys(FahberRequests::CATEGORIES))],
            'title' => ['required', 'string', 'min:8', 'max:160'],
            'body' => ['nullable', 'string', 'max:1000'],
            'city' => ['required', 'string', 'max:80'],
            'district' => ['nullable', 'string', 'max:80'],
            'budget' => ['nullable', 'string', 'max:60'],
        ], ['title.required' => 'Décrivez votre besoin en une phrase.', 'title.min' => 'Décrivez votre besoin en une phrase.', 'city.required' => 'Indiquez votre ville.']);
        if (DB::table('marketplace_requests')->where('marketplace_account_id', $account->id)->where('created_at', '>=', now()->subDay())->count() >= 5) {
            throw ValidationException::withMessages(['title' => 'Vous avez déjà publié 5 annonces aujourd’hui.']);
        }
        $row = $requests->publish($account, $data);
        $row->author = $account->name;

        return response()->json(['request' => $this->requestPayload($row)], 201);
    }

    /** Suivi d'une annonce par son auteur : profils qui correspondent (floutés tant que non débloqués) et réponses. */
    public function requestDetail(Request $request, int $id, FahberRequests $requests): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $row = DB::table('marketplace_requests')->where('id', $id)->where('marketplace_account_id', $account->id)->first() ?? abort(404);
        $row->author = $account->name;
        $unlocked = $requests->unlocked($id);
        $matches = $requests->matches($row)->take(30)->map(fn ($m) => $unlocked ? [
            'slug' => $m['org']->slug, 'name' => $m['org']->name, 'sector_label' => $this->labelOf($m['org']),
            'city' => $m['org']->stores->pluck('city')->filter()->first(), 'logo_url' => self::publicUrl($m['org']->marketplace_logo),
        ] : ['sector_label' => $this->labelOf($m['org'])])->values();
        $replies = DB::table('marketplace_request_replies as p')->join('marketplace_accounts as a', 'a.id', '=', 'p.marketplace_account_id')
            ->where('p.marketplace_request_id', $id)->orderBy('p.id')->get(['p.body', 'p.created_at', 'a.name', 'a.phone'])
            ->map(fn ($p) => ['name' => $p->name, 'phone' => $p->phone, 'body' => $p->body, 'at' => substr((string) $p->created_at, 0, 16)]);

        return response()->json(['request' => $this->requestPayload($row), 'unlocked' => $unlocked, 'matches' => $matches, 'replies' => $replies,
            'offers' => [['plan' => 'annonce', 'label' => 'Cette annonce · 7 jours', 'price' => 1000], ['plan' => 'plus', 'label' => 'Belyah Plus · toutes vos annonces, 1 mois', 'price' => 2500]]]);
    }

    /** « Je peux aider » : réponse à une annonce ; l'auteur voit le nom et peut écrire sur WhatsApp. */
    public function replyRequest(Request $request, int $id): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $row = DB::table('marketplace_requests')->where('id', $id)->where('status', 'open')->where('expires_at', '>', now())->first() ?? abort(404);
        abort_if($row->marketplace_account_id === $account->id, 422, 'C’est votre annonce.');
        $data = $request->validate(['body' => ['required', 'string', 'min:5', 'max:600']], ['body.required' => 'Écrivez votre proposition.']);
        DB::table('marketplace_request_replies')->updateOrInsert(
            ['marketplace_request_id' => $id, 'marketplace_account_id' => $account->id],
            ['body' => $data['body'], 'created_at' => now(), 'updated_at' => now()],
        );

        return response()->json(['ok' => true], 201);
    }

    /** Mes annonces. */
    public function myRequests(Request $request): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $rows = DB::table('marketplace_requests')->where('marketplace_account_id', $account->id)->orderByDesc('id')->limit(30)->get();

        return response()->json(['requests' => $rows->map(fn ($r) => $this->requestPayload(tap($r, fn ($x) => $x->author = $account->name)))->values()]);
    }

    private function requestPayload(object $r): array
    {
        return [
            'id' => $r->id, 'kind' => $r->kind, 'category' => $r->category, 'category_label' => FahberRequests::label($r->category),
            'title' => $r->title, 'body' => $r->body, 'city' => $r->city, 'district' => $r->district, 'budget' => $r->budget,
            'urgent' => (bool) $r->urgent, 'matches_count' => (int) $r->matches_count,
            'author' => Str::of((string) ($r->author ?? ''))->before(' ')->value(),
            'created_at' => substr((string) $r->created_at, 0, 16), 'expires_at' => substr((string) $r->expires_at, 0, 10),
            'open' => $r->status === 'open' && $r->expires_at > now()->toDateTimeString(),
        ];
    }

    /** Position à afficher sur la carte : le premier établissement placé. */
    private function point(Collection $stores): ?array
    {
        $s = $stores->first(fn ($s) => $s->latitude !== null && $s->longitude !== null);

        return $s ? ['lat' => (float) $s->latitude, 'lng' => (float) $s->longitude] : null;
    }

    /** Le gérant place son établissement sur la carte (position du téléphone). */
    public function locate(Request $request, string $slug): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $organization = $account->organizations()->where('slug', $slug)->first() ?? abort(403, 'Cette entreprise n’est pas dans votre profil.');
        $data = $request->validate([
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
            'store_id' => ['nullable', 'integer'],
        ]);
        $store = $organization->stores()->when($data['store_id'] ?? null, fn ($q, $id) => $q->whereKey($id))->orderBy('id')->firstOrFail();
        $store->forceFill(['latitude' => round((float) $data['lat'], 7), 'longitude' => round((float) $data['lng'], 7)])->save();

        return response()->json(['ok' => true, 'store' => $store->name]);
    }

    /** Swiper des bons plans : vu, passé, offre ouverte ou gardé (compteurs du bon plan, sans donnée personnelle). */
    public function dealHit(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['action' => ['required', Rule::in(['view', 'skip', 'open', 'save'])]]);
        $column = ['view' => 'views', 'skip' => 'skips', 'open' => 'opens', 'save' => 'saves'][$data['action']];
        $updated = MarketplaceDeal::active()->whereKey($id)->whereIn('organization_id', $this->listed()->select('id'))->increment($column);

        return response()->json(['ok' => $updated > 0], $updated > 0 ? 200 : 404);
    }

    /** Statistiques sans donnée personnelle : visite de l'accueil, fiche vue, clic WhatsApp ou réservation. */
    public function track(Request $request): JsonResponse
    {
        $data = $request->validate(['type' => ['required', Rule::in(MarketplaceStats::TYPES)], 'slug' => ['nullable', 'string', 'max:120']]);
        $organizationId = null;
        if ($data['type'] !== 'visit') {
            $organizationId = filled($data['slug'] ?? null) ? $this->listed()->where('slug', $data['slug'])->value('id') : null;
            if ($organizationId === null) {
                return response()->json(['ok' => false], 404);
            }
        }
        MarketplaceStats::hit($data['type'], $organizationId);

        return response()->json(['ok' => true]);
    }

    /** Listes du formulaire « Ajouter mon entreprise » : activités et pays. */
    public function options(): JsonResponse
    {
        return response()->json([
            // Univers de Belyah et leurs métiers (étape 1 de la création).
            'sectors' => collect(FahberUniverses::active())->map(fn ($u, $key) => ['value' => $key, 'label' => $u['label'], 'icon' => $u['icon'], 'metiers' => $u['metiers']])->values(),
            'countries' => collect(Organization::COUNTRIES)->map(fn ($label, $code) => ['value' => $code, 'label' => $label])->values(),
        ]);
    }

    /**
     * « Ajouter mon entreprise » : crée l'entreprise dans le SaaS (offre
     * Gratuit, modules de base), son compte administrateur et sa vitrine.
     */
    public function store(Request $request, MarketplaceSignup $signup): JsonResponse
    {
        $account = FahberAuth::account($request);
        if ($account && ! $account->canCreateBusiness()) {
            return response()->json([
                'message' => 'Vous avez déjà '.$account->businessLimit().' vitrines. Vous gérez plusieurs établissements ? Passez à l’offre Premium, ou écrivez-nous sur WhatsApp.',
                'code' => 'business_limit',
                'errors' => ['form' => ['Vous avez déjà '.$account->businessLimit().' vitrines. Vous gérez plusieurs établissements ? Passez à l’offre Premium, ou écrivez-nous sur WhatsApp.']],
            ], 422);
        }
        $data = $request->validate([
            'organization_name' => ['required', 'string', 'max:120'],
            // Depuis Belyah : un univers et un métier ; le secteur du SaaS s'en déduit.
            'univers' => ['nullable', Rule::in([...FahberUniverses::enabled(), FahberUniverses::OTHER])],
            'activity' => ['nullable', 'string', 'max:120'],
            'profile' => ['nullable', Rule::in(FahberUniverses::PROFILES)],
            'modes' => ['nullable', 'array'],
            'modes.*' => [Rule::in(array_keys(FahberUniverses::MODES))],
            'sector' => ['required_without:univers', 'nullable', Rule::in(Organization::PUBLIC_SECTORS)],
            'country' => ['required', Rule::in(array_keys(Organization::COUNTRIES))],
            'city' => ['required', 'string', 'max:80'],
            'slogan' => ['nullable', 'string', 'max:120'],
            'color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'description' => ['nullable', 'string', 'max:600'],
            'problem' => ['nullable', 'string', 'max:600'],
            'whatsapp' => ['required', 'string', 'max:30'],
            'lat' => ['nullable', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'numeric', 'between:-180,180'],
            'website' => ['nullable', 'url:http,https', 'max:255'],
            'logo' => ['nullable', 'image', 'max:3072'],
            // Depuis l'app Belyah : au moins une prestation ou un produit dès la création.
            'items' => [$account ? 'required' : 'nullable', 'array', 'min:1', 'max:30'],
            'items.*.type' => ['required', Rule::in([CatalogItem::TYPE_SERVICE, CatalogItem::TYPE_PRODUCT])],
            'items.*.name' => ['required', 'string', 'max:120'],
            'items.*.price' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'items.*.duration_minutes' => ['nullable', 'integer', 'min:5', 'max:1440'],
            'items.*.image' => ['nullable', 'image', 'max:3072'],
            'name' => [$account ? 'nullable' : 'required', 'string', 'max:120'],
            'email' => [$account ? 'nullable' : 'required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => [$account ? 'nullable' : 'required', Password::defaults()],
            'terms' => ['accepted'],
            'tips' => ['nullable', 'boolean'],
            'site_web' => ['nullable', 'max:0'],
        ], [
            'organization_name.required' => 'Indiquez le nom de votre entreprise.',
            'city.required' => 'Indiquez votre ville.',
            'whatsapp.required' => 'Indiquez le numéro WhatsApp de l’entreprise.',
            'items.required' => 'Ajoutez au moins un service ou un produit.',
            'items.min' => 'Ajoutez au moins un service ou un produit.',
            'items.*.name.required' => 'Indiquez le nom du service.',
            'email.unique' => 'Un compte '.BrandContext::name(BrandContext::current()).' existe déjà avec cet email : connectez-vous pour compléter votre vitrine.',
            'terms.accepted' => 'Acceptez les conditions pour créer votre entreprise.',
            'website.url' => 'Adresse du site invalide (ex. : https://monsite.com).',
        ]);

        if (filled($data['univers'] ?? null)) {
            // « Autre » : métier saisi librement, rangé dans le bien-être.
            if ($data['univers'] === FahberUniverses::OTHER) {
                if (blank($data['activity'] ?? null)) {
                    throw ValidationException::withMessages(['activity' => 'Indiquez votre activité.']);
                }
                $data['univers'] = FahberUniverses::OTHER_UNIVERSE;
                $data['activity'] = trim($data['activity']);
            }
            $universe = FahberUniverses::ALL[$data['univers']];
            $data['activity'] = filled($data['activity'] ?? null) ? $data['activity'] : $universe['metiers'][0];
            $data['sector'] = FahberUniverses::sectorFor($data['univers'], $data['activity']);
        }
        $data['whatsapp'] = PhoneNormalizer::normalize($data['whatsapp'])
            ?? throw ValidationException::withMessages(['whatsapp' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);
        foreach ($data['items'] ?? [] as $i => $row) {
            $data['items'][$i]['image'] = $request->file("items.{$i}.image");
        }

        // Compte Belyah connecté (code WhatsApp) : l'entreprise devient une de ses pages.
        // Sans email, aucun email n'est envoyé ; l'accès au SaaS viendra plus tard.
        $withEmail = filled($data['email'] ?? null);
        if ($account) {
            $data['name'] = ($data['name'] ?? null) ?: $account->name;
            $data['email'] = $withEmail ? $data['email'] : 'wa'.$account->phone.'.'.Str::lower(Str::random(8)).User::PLACEHOLDER_EMAIL_DOMAIN;
            $data['password'] = ($data['password'] ?? null) ?: Str::random(32);
        }

        $organization = $signup->create($data, $request->file('logo'));
        if (filled($data['univers'] ?? null)) {
            $organization->forceFill([
                'marketplace_universe' => $data['univers'],
                'marketplace_profile' => $data['profile'] ?? 'structure',
                'marketplace_modes' => ($data['profile'] ?? null) === 'independant' ? array_values(array_unique($data['modes'] ?? [])) ?: ['domicile'] : null,
            ])->save();
        }
        if (isset($data['lat'], $data['lng'])) {
            $organization->stores()->orderBy('id')->first()?->forceFill(['latitude' => $data['lat'], 'longitude' => $data['lng']])->save();
        }
        if (! empty($data['tips'])) {
            $organization->forceFill(['marketplace_tips_consent_at' => now()])->save();
        }
        if ($account) {
            $account->organizations()->syncWithoutDetaching([$organization->id => ['role' => 'owner']]);
            FahberAuth::confirmCreated($account, $organization);
        }
        if ($withEmail) {
            $signup->welcome($organization, $data['email'], $data['name']);
        }

        return response()->json([
            'slug' => $organization->slug,
            'login_url' => route('login'),
            'settings_url' => route('settings.online-page'),
        ], 201);
    }

    /** Demande de contact : fiche client (source Belyah) et tâche « À faire ». */
    /** « Revendiquer ce profil » : le pro certifie être l'établissement ; l'équipe vérifie avant de lui confier la vitrine. */
    public function claim(Request $request, string $slug): JsonResponse
    {
        $organization = $this->find($slug);
        abort_unless(MarketplaceClaims::isUnclaimed($organization), 409, 'Cette vitrine est déjà gérée par son professionnel.');
        $data = $request->validate([
            'certify' => ['accepted'],
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'role' => ['required', Rule::in(array_keys(MarketplaceClaim::ROLES))],
            'message' => ['nullable', 'string', 'max:600'],
            'site_web' => ['nullable', 'max:0'],
        ], [
            'certify.accepted' => 'Cochez la case pour certifier être ce professionnel.',
            'name.required' => 'Indiquez votre nom.',
            'phone.required' => 'Indiquez votre numéro WhatsApp.',
        ]);
        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);

        MarketplaceClaim::updateOrCreate(
            ['organization_id' => $organization->id, 'phone' => $phone, 'status' => 'pending'],
            ['name' => $data['name'], 'role' => $data['role'], 'message' => $data['message'] ?? null, 'certified_at' => now(), 'ip' => $request->ip()],
        );

        return response()->json(['ok' => true], 201);
    }

    public function contact(Request $request, string $slug): JsonResponse
    {
        $organization = $this->find($slug);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'message' => ['required', 'string', 'max:1000'],
            'store_id' => ['nullable', 'integer'],
            'website' => ['nullable', 'max:0'],
        ], [
            'name.required' => 'Indiquez votre nom.',
            'phone.required' => 'Indiquez votre numéro WhatsApp.',
            'message.required' => 'Écrivez votre message.',
            'website.max' => 'Demande refusée.',
        ]);

        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);
        $store = $organization->stores()->whereKey($data['store_id'] ?? 0)->first() ?? $organization->stores()->orderBy('id')->first()
            ?? throw new NotFoundHttpException('Entreprise sans établissement.');

        $this->intake($organization, $store, $phone, trim($data['name']), 'Belyah · Demande de contact de '.trim($data['name']), trim($data['message']));

        MarketplaceStats::hit('contact', $organization->id);

        return response()->json(['status' => 'sent'], 201);
    }

    /** Fiche client (source « marketplace ») et tâche « À faire » : contact et inscription à un événement. */
    private function intake(Organization $organization, Store $store, string $phone, string $name, string $title, string $details): ?int
    {
        return DB::transaction(function () use ($organization, $store, $phone, $name, $title, $details) {
            $contact = Contact::where('store_id', $store->id)->where('phone_e164', $phone)->first()
                ?? Contact::create(['store_id' => $store->id, 'phone_e164' => $phone, 'name' => $name, 'consent_status' => 'unknown']);
            $customer = $contact->fresh()->customer;

            if ($customer !== null && $customer->acquisition_source === null) {
                $customer->forceFill(['acquisition_source' => 'marketplace', 'acquisition_data' => ['utm_source' => 'connectlyx'], 'acquired_at' => now()])->saveQuietly();
            }

            Task::create([
                'organization_id' => $organization->id,
                'store_id' => $store->id,
                'customer_id' => $customer?->id,
                'contact_id' => $contact->id,
                'kind' => 'online_request',
                'title' => $title,
                'details' => mb_substr($details, 0, 500),
                'due_on' => today(),
            ]);

            return $customer?->id;
        });
    }

    /** Événements à venir des entreprises visibles : ville, période (aujourd'hui, week-end, mois), gratuits. */
    public function events(Request $request): JsonResponse
    {
        $data = $request->validate(['city' => ['nullable', 'string', 'max:80'], 'period' => ['nullable', Rule::in(['today', 'weekend', 'month'])], 'free' => ['nullable', 'boolean']]);
        $query = MarketplaceEvent::upcoming()->whereIn('organization_id', $this->listed()->select('id'))
            ->with('organization')->withSum('registrations', 'seats')->orderBy('starts_at');

        if (! empty($data['city'])) {
            $query->where('city', $data['city']);
        }
        if (! empty($data['free'])) {
            $query->where(fn ($q) => $q->whereNull('price')->orWhere('price', 0));
        }
        match ($data['period'] ?? null) {
            'today' => $query->where('starts_at', '<=', now()->endOfDay()),
            'weekend' => $query->whereBetween('starts_at', [now()->endOfWeek()->subDays(1)->startOfDay(), now()->endOfWeek()]),
            'month' => $query->where('starts_at', '<=', now()->endOfMonth()),
            default => null,
        };

        $events = $query->limit(60)->get();

        return response()->json([
            'events' => $events->map->toPublic()->values(),
            'cities' => MarketplaceEvent::upcoming()->whereIn('organization_id', $this->listed()->select('id'))->whereNotNull('city')->distinct()->orderBy('city')->pluck('city'),
        ]);
    }

    /** Inscription à un événement : places vérifiées, fiche client, tâche, une seule inscription par numéro. */
    public function registerEvent(Request $request, MarketplaceEvent $event): JsonResponse
    {
        abort_unless($event->starts_at->gte(now()->startOfDay()) && $this->listed()->whereKey($event->organization_id)->exists(), 404);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'seats' => ['nullable', 'integer', 'min:1', 'max:10'],
            'website' => ['nullable', 'max:0'],
        ], ['name.required' => 'Indiquez votre nom.', 'phone.required' => 'Indiquez votre numéro WhatsApp.']);
        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);
        $seats = (int) ($data['seats'] ?? 1);

        if ($event->registrations()->where('phone', $phone)->exists()) {
            throw ValidationException::withMessages(['phone' => 'Vous êtes déjà inscrit à cet événement.']);
        }
        if ($event->capacity && $event->placesLeft() < $seats) {
            throw ValidationException::withMessages(['seats' => 'Il ne reste plus assez de places.']);
        }

        $organization = $event->organization;
        $store = $organization->stores()->orderBy('id')->firstOrFail();
        $customerId = $this->intake($organization, $store, $phone, trim($data['name']), "Belyah · Inscription à « {$event->title} »", trim($data['name'])." ({$seats} place(s)) · ".$event->starts_at->format('d/m/Y H:i'));
        $event->registrations()->create(['name' => trim($data['name']), 'phone' => $phone, 'seats' => $seats, 'customer_id' => $customerId]);

        return response()->json(['status' => 'registered', 'places_left' => $event->placesLeft()], 201);
    }

    /** @return array<string, mixed> carte d'une entreprise dans la liste */
    private function summary(Organization $organization): array
    {
        $stores = $organization->relationLoaded('stores') ? $organization->stores : $organization->stores()->get();
        $prices = CatalogItem::where('organization_id', $organization->id)->where('active', true)->whereNotNull('price')->where('price', '>', 0);
        $names = (clone $prices)->orderBy('name')->limit(40)->pluck('name')->all();
        $deals = MarketplaceDeal::active()->where('organization_id', $organization->id)->get(['id', 'price', 'old_price']);

        return [
            'slug' => $organization->slug,
            'name' => $organization->name,
            'sector' => $organization->sector ?? 'autre',
            'univers' => FahberUniverses::of($organization),
            'sector_label' => $this->labelOf($organization),
            'country' => $organization->country ?: 'GA',
            'country_label' => Organization::COUNTRIES[$organization->country ?: 'GA'] ?? $organization->country,
            'cities' => $this->cities($stores),
            'description' => (string) $organization->marketplace_description,
            'slogan' => $organization->marketplace_slogan,
            // Couleur de la vitrine choisie par l'entreprise (null : couleur de l'univers).
            'color' => $organization->marketplace_color,
            // Carte digitale de l'entreprise : le lien court et le QR code l'ouvrent (sinon la vitrine).
            'card_url' => DigitalCard::where('organization_id', $organization->id)->where('is_active', true)->orderBy('id')->first()?->publicUrl(),
            'logo_url' => self::publicUrl($organization->marketplace_logo),
            // Affiche de la carte : la première photo du catalogue (sinon l'image du thème, côté site).
            'cover_url' => self::publicUrl(CatalogItem::where('organization_id', $organization->id)->where('active', true)->whereNotNull('image_path')->orderBy('id')->value('image_path')),
            'services_count' => count($names),
            'price_from' => (clone $prices)->min('price') !== null ? (int) (clone $prices)->min('price') : null,
            'bookable' => $this->bookable($organization),
            'featured' => $organization->marketplace_featured_until !== null && $organization->marketplace_featured_until->gte(today()),
            'point' => $this->point($stores),
            // Filtres de la liste des entreprises : quartier, horaires de la semaine, bons plans en cours.
            // Indépendant (coach, praticien sans structure) et où il suit ses clients.
            'profile' => $organization->marketplace_profile ?: 'structure',
            'modes' => $organization->marketplace_modes ?? [],
            // Catégories (pour qui, spécialités) : pastilles de l'annuaire.
            'tags' => BelyahTags::of($organization),
            // Le pro propose des formations (badge « Forme aussi »).
            // Produits vendus au salon (pastille « Produits en vente » de l'annuaire).
            'products_count' => CatalogItem::where('organization_id', $organization->id)->where('type', CatalogItem::TYPE_PRODUCT)->where('active', true)->count(),
            'trains' => FahberManageController::trainingsOf($organization)['enabled'] && FahberManageController::trainingsOf($organization)['items'] !== [],
            'district' => $organization->stores->firstWhere('district')?->district ?? (preg_match('/Quartier\s*:\s*([^—\n.]+)/u', (string) $organization->marketplace_description, $m) ? trim($m[1]) : null),
            'hours' => $stores->first()?->bookingHours(),
            'deals_count' => $deals->count(),
            'best_discount' => $deals->map(fn (MarketplaceDeal $d) => $d->old_price ? (int) round((1 - $d->price / $d->old_price) * 100) : 0)->max() ?: null,
            'keywords' => $names,
            // Services montrés sur la carte de la liste (le tri se fait dans index()).
            // Compteur de visites de la page du pro (liste et vitrine).
            'views' => MarketplaceStats::views()[$organization->id] ?? 0,
            // Photos de la carte (défilement sans ouvrir la vitrine) et WhatsApp du bouton « Contacter ».
            'photos' => CatalogItem::where('organization_id', $organization->id)->where('active', true)->whereNotNull('image_path')->where('image_path', 'not like', '%.svg')
                ->orderBy('id')->limit(6)->pluck('image_path')->map(fn ($p) => self::publicUrl($p))->filter()->values()->all(),
            'whatsapp' => $stores->first(fn ($s) => $s->bookingPhone())?->bookingPhone(),
            'unclaimed' => MarketplaceClaims::isUnclaimed($organization),
            'all_services' => CatalogItem::where('organization_id', $organization->id)->where('active', true)->where('type', CatalogItem::TYPE_SERVICE)
                ->orderByRaw('image_path is null')->orderBy('name')->limit(40)->get(['id', 'name', 'price', 'duration_minutes'])
                ->map(fn (CatalogItem $i) => ['id' => $i->id, 'name' => $i->name, 'price' => $i->price !== null ? (int) $i->price : null, 'duration_minutes' => $i->duration_minutes ? (int) $i->duration_minutes : null])->all(),
        ];
    }

    /** @return list<string> */
    private function cities(Collection $stores): array
    {
        return $stores->pluck('city')->filter()->map(fn ($c) => trim((string) $c))->unique()->sort()->values()->all();
    }

    /** Réservation en ligne ouverte et au moins une prestation réservable. */
    private function bookable(Organization $organization): bool
    {
        // Vitrine créée par Belyah, pas encore revendiquée : pas de réservation au nom d'un salon qui ne le sait pas.
        if (MarketplaceClaims::isUnclaimed($organization)) {
            return false;
        }
        if (! ($organization->bookingSettings()['enabled'] ?? false) || ! $organization->hasModule('rdv')) {
            return false;
        }

        $booking = app(BookingController::class);

        return $booking->services($organization)->isNotEmpty() && $booking->stores($organization)->isNotEmpty();
    }

    /** @return list<array<string, mixed>> formules actives d'une entreprise */
    public static function plansOf(Organization $organization): array
    {
        $order = ['sessions' => 1, 'once' => 2, 'month' => 3, 'season' => 4, 'year' => 5];

        return Plan::where('organization_id', $organization->id)->where('active', true)->get()
            ->sortBy(fn (Plan $p) => [$order[$p->period] ?? 9, (int) $p->price])
            ->map(fn (Plan $p) => ['id' => $p->id, 'name' => $p->name, 'period' => $p->period, 'period_label' => Plan::PERIODS[$p->period] ?? $p->period,
                'price' => (int) $p->price, 'sessions_count' => $p->sessions_count, 'description' => $p->description, 'label' => $p->priceLabel()])
            ->values()->all();
    }

    /**
     * « Choisir cette formule » : la demande arrive chez le pro (fiche client, tâche
     * « À faire », WhatsApp au gérant) ; il crée l'abonnement dans ClientlyX.
     */
    public function requestPlan(Request $request, string $slug, int $planId): JsonResponse
    {
        $account = FahberAuth::account($request) ?? abort(401, 'Connectez-vous.');
        $organization = $this->find($slug);
        $plan = Plan::where('organization_id', $organization->id)->where('active', true)->findOrFail($planId);
        $data = $request->validate(['message' => ['nullable', 'string', 'max:600']]);
        $store = $organization->stores()->orderBy('id')->firstOrFail();

        $this->intake($organization, $store, $account->phone, $account->name, "Belyah · Formule demandée : {$plan->name}",
            trim($plan->priceLabel().(filled($data['message'] ?? null) ? "\n".$data['message'] : '')));
        AlertFahberManagerJob::dispatch($store->id, "Formule demandée : {$plan->name} ({$plan->priceLabel()})", $account->name, $account->phone);

        return response()->json(['ok' => true], 201);
    }

    /** Adresse publique d'une image de la vitrine (disque « public »). */
    public static function publicUrl(?string $path): ?string
    {
        return filled($path) ? Storage::disk('public')->url($path) : null;
    }

    /** Libellé affiché d'une entreprise : son univers Belyah, sinon son secteur. */
    private function labelOf(Organization $organization): string
    {
        $key = FahberUniverses::of($organization);

        return $key !== null ? FahberUniverses::label($key) : $this->sectorLabel($organization->sector ?? 'autre');
    }

    private function sectorLabel(string $sector): string
    {
        if ($sector === 'commerce') {
            return 'Boutiques et commerces';
        }

        return Organization::SECTORS[$sector]['label'] ?? 'Autres activités';
    }
}
