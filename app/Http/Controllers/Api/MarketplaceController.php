<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\BookingController;
use App\Http\Controllers\Controller;
use App\Models\CatalogItem;
use App\Models\Contact;
use App\Models\Organization;
use App\Models\Store;
use App\Models\Task;
use App\Services\PhoneNormalizer;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * API publique de ConnectlyX, la marketplace des entreprises ClientlyX
 * (front Next.js, docs/connectlyx-site). Seules les entreprises qui ont
 * choisi d'y apparaître (organizations.marketplace_listed, Paramètres › Ma
 * page en ligne) et qui ne sont pas suspendues sont visibles.
 *
 * La prise de rendez-vous reprend les règles de la page /rdv (même verrou,
 * mêmes créneaux, BookingController::book) ; une demande de contact crée la
 * fiche client (source « ConnectlyX ») et une tâche dans « À faire ».
 */
class MarketplaceController extends Controller
{
    /** Entreprises visibles sur ConnectlyX. */
    private function listed(): Builder
    {
        return Organization::query()
            ->where('marketplace_listed', true)
            ->where(fn ($q) => $q->whereNull('status')->orWhere('status', '!=', Organization::STATUS_SUSPENDED));
    }

    private function find(string $slug): Organization
    {
        return $this->listed()->where('slug', $slug)->first() ?? throw new NotFoundHttpException('Entreprise introuvable.');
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

        $all = $this->listed()->with(['stores' => fn ($q) => $q->orderBy('name')])->orderBy('name')->get()->map(fn (Organization $o) => $this->summary($o));
        $q = mb_strtolower(trim((string) ($data['q'] ?? '')));
        $matches = fn (array $b, array $except = []) => (in_array('country', $except, true) || empty($data['country']) || $b['country'] === strtoupper($data['country']))
            && (in_array('city', $except, true) || empty($data['city']) || in_array(mb_strtolower($data['city']), array_map('mb_strtolower', $b['cities']), true))
            && (in_array('sector', $except, true) || empty($data['sector']) || $b['sector'] === $data['sector'])
            && ($q === '' || str_contains(mb_strtolower($b['name'].' '.$b['description'].' '.$b['sector_label'].' '.implode(' ', $b['cities']).' '.implode(' ', $b['keywords'])), $q));

        $count = fn (string $facet, callable $values) => $all->filter(fn ($b) => $matches($b, [$facet]))
            ->flatMap(fn ($b) => (array) $values($b))->filter()->countBy()->sortKeys()
            ->map(fn ($n, $key) => ['value' => $key, 'count' => $n])->values();

        return response()->json([
            'businesses' => $all->filter(fn ($b) => $matches($b))->map(fn ($b) => collect($b)->except('keywords')->all())->values(),
            'filters' => [
                'countries' => $count('country', fn ($b) => $b['country'])->map(fn ($c) => [...$c, 'label' => Organization::COUNTRIES[$c['value']] ?? $c['value']]),
                'cities' => $count('city', fn ($b) => $b['cities'])->map(fn ($c) => [...$c, 'label' => $c['value']]),
                'sectors' => $count('sector', fn ($b) => $b['sector'])->map(fn ($c) => [...$c, 'label' => $this->sectorLabel($c['value'])]),
            ],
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
            ...$this->summary($organization),
            'stores' => $organization->stores->map(fn (Store $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'city' => $s->city,
                'whatsapp' => $s->bookingPhone(),
                'bookable' => $bookable && array_filter($s->bookingHours()) !== [],
            ])->values(),
            'services' => $catalog->where('type', CatalogItem::TYPE_SERVICE)->map(fn (CatalogItem $i) => [
                'id' => $i->id,
                'name' => $i->name,
                'category' => $i->category?->name,
                'price' => $i->price !== null ? (int) $i->price : null,
                'duration_minutes' => $i->duration_minutes ? (int) $i->duration_minutes : null,
                'bookable' => in_array($i->id, $bookableIds, true),
                'store_ids' => $i->stores->pluck('id')->values(),
            ])->values(),
            'products' => $catalog->where('type', CatalogItem::TYPE_PRODUCT)->whereNotNull('price')->take(30)->map(fn (CatalogItem $i) => [
                'id' => $i->id,
                'name' => $i->name,
                'category' => $i->category?->name,
                'price' => (int) $i->price,
            ])->values(),
            'booking' => $bookable ? ['welcome' => $organization->bookingSettings()['welcome'] ?? null] : null,
        ]);
    }

    /** Jours ouverts et créneaux libres (mêmes règles que la page /rdv). */
    public function slots(Request $request, string $slug): JsonResponse
    {
        return app(BookingController::class)->slots($request, $this->find($slug));
    }

    /** Prise de rendez-vous en ligne. */
    public function book(Request $request, string $slug): JsonResponse
    {
        $organization = $this->find($slug);
        $appointment = app(BookingController::class)->book($request, $organization, 'connectlyx');

        return response()->json([
            'status' => $appointment->status,
            'service' => $appointment->service,
            'starts_at' => $appointment->starts_at->format('Y-m-d\TH:i'),
            'store' => $appointment->store->name,
            // Page de confirmation de l'entreprise (annulation possible).
            'confirmation_url' => route('booking.confirmation', [$organization->slug, $appointment->cancel_token]),
        ], 201);
    }

    /** Demande de contact : fiche client (source ConnectlyX) et tâche « À faire ». */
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

        DB::transaction(function () use ($organization, $store, $phone, $data) {
            $contact = Contact::where('store_id', $store->id)->where('phone_e164', $phone)->first()
                ?? Contact::create(['store_id' => $store->id, 'phone_e164' => $phone, 'name' => trim($data['name']), 'consent_status' => 'unknown']);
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
                'title' => 'ConnectlyX · Demande de contact de '.trim($data['name']),
                'details' => mb_substr(trim($data['message']), 0, 500),
                'due_on' => today(),
            ]);
        });

        return response()->json(['status' => 'sent'], 201);
    }

    /** @return array<string, mixed> carte d'une entreprise dans la liste */
    private function summary(Organization $organization): array
    {
        $stores = $organization->relationLoaded('stores') ? $organization->stores : $organization->stores()->get();
        $prices = CatalogItem::where('organization_id', $organization->id)->where('active', true)->whereNotNull('price')->where('price', '>', 0);
        $names = (clone $prices)->orderBy('name')->limit(40)->pluck('name')->all();

        return [
            'slug' => $organization->slug,
            'name' => $organization->name,
            'sector' => $organization->sector ?? 'autre',
            'sector_label' => $this->sectorLabel($organization->sector ?? 'autre'),
            'country' => $organization->country ?: 'GA',
            'country_label' => Organization::COUNTRIES[$organization->country ?: 'GA'] ?? $organization->country,
            'cities' => $this->cities($stores),
            'description' => (string) $organization->marketplace_description,
            'services_count' => count($names),
            'price_from' => (clone $prices)->min('price') !== null ? (int) (clone $prices)->min('price') : null,
            'bookable' => $this->bookable($organization),
            'keywords' => $names,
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
        if (! ($organization->bookingSettings()['enabled'] ?? false) || ! $organization->hasModule('rdv')) {
            return false;
        }

        $booking = app(BookingController::class);

        return $booking->services($organization)->isNotEmpty() && $booking->stores($organization)->isNotEmpty();
    }

    private function sectorLabel(string $sector): string
    {
        return Organization::SECTORS[$sector]['label'] ?? 'Autres activités';
    }
}
