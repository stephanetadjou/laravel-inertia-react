<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Api\MarketplaceController;
use App\Models\BookableResource;
use App\Models\CatalogItem;
use App\Models\Customer;
use App\Models\MarketplaceDeal;
use App\Models\MarketplaceEvent;
use App\Models\Organization;
use App\Models\Task;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Modules\CarteDigitale\Services\DigitalCards;
use App\Modules\Location\Models\RideFare;
use App\Modules\Location\Models\VehicleRequest;
use App\Modules\Location\Models\VehicleSale;
use App\Modules\Location\Services\RentalDesk;
use App\Services\ActionLists;
use App\Services\Audit;
use App\Services\Fleet;
use App\Services\MarketplaceStats;
use App\Services\PhoneNormalizer;
use App\Support\OnlinePage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Lien public d'une entreprise : « Que souhaitez-vous ? » (/rdv/{slug}) et
 * réglages (Paramètres › Ma page en ligne). Chaque envoi crée ou retrouve la
 * fiche client (source « Lien en ligne », ou carte digitale avec ?carte=),
 * la bonne demande et une tâche dans « À faire ».
 */
class OnlinePageController extends Controller
{
    public function show(Request $request, Organization $organization): Response
    {
        $card = $this->card($organization, $request->query('carte'));
        $phone = $organization->stores()->get()->map->bookingPhone()->filter()->first();
        $location = $organization->hasModule('location') || $organization->hasModule('vehicules');

        return Inertia::render('OnlinePage/Show', [
            'organization' => ['name' => $organization->name, 'slug' => $organization->slug],
            'stores' => $organization->stores()->orderBy('name')->get(['id', 'name', 'city']),
            'choices' => collect(OnlinePage::enabledChoices($organization))->map(fn ($k) => ['key' => $k, ...OnlinePage::CHOICES[$k]])->values(),
            'card' => $card ? ['slug' => $card->slug, 'name' => $card->name] : null,
            'whatsapp' => $phone ? ActionLists::whatsappUrl($phone, "Bonjour {$organization->name}, je souhaite être rappelé(e).") : null,
            'fares' => $location ? RideFare::where('organization_id', $organization->id)->orderBy('label')->get(['label', 'price']) : [],
            'categories' => $location ? BookableResource::fleet($organization->id)->where('status', 'available')->get()->groupBy('category')
                ->map(fn ($g, $c) => ['key' => $c, 'label' => BookableResource::CATEGORIES[$c] ?? $c, 'from' => (int) $g->min('price_day')])->values() : [],
            'forSale' => $location ? BookableResource::where('organization_id', $organization->id)->where('kind', 'vehicule')->where('status', 'for_sale')->orderBy('name')->get()
                ->map(fn ($v) => ['id' => $v->id, 'label' => $v->name, 'mileage' => $v->mileage, 'price' => $v->sale_price,
                    'url' => $v->getRawOriginal('sale_token') ? url('/annonce/'.$v->getRawOriginal('sale_token')) : null,
                    'reserved' => VehicleSale::where('resource_id', $v->id)->where('status', 'reserved')->exists()])->values() : [],
            'services' => CatalogItem::where('organization_id', $organization->id)->where('active', true)->whereNotNull('price')->orderBy('name')->limit(20)->get(['name', 'price']),
            'depositPercent' => 30,
            'sent' => session('online_sent'),
        ]);
    }

    /** Véhicules libres sur une période (formulaire « Louer »). */
    public function available(Request $request, Organization $organization): JsonResponse
    {
        abort_unless($organization->hasModule('location'), 404);
        $data = $request->validate(['from' => ['required', 'date'], 'to' => ['required', 'date', 'after:from']]);
        $from = Carbon::parse($data['from']);
        $to = Carbon::parse($data['to']);
        $days = RentalDesk::days($from, $to);

        $vehicles = BookableResource::fleet($organization->id)->where('status', 'available')->orderBy('price_day')->get()
            ->filter(fn ($v) => Fleet::conflict($v->id, $from, $to) === null)
            ->map(fn ($v) => ['id' => $v->id, 'label' => $v->name, 'category' => BookableResource::CATEGORIES[$v->category] ?? null, 'price_day' => (int) $v->price_day, 'estimate' => (int) $v->price_day * $days])
            ->values();

        return response()->json(['days' => $days, 'vehicles' => $vehicles]);
    }

    public function submit(Request $request, Organization $organization, RentalDesk $desk): RedirectResponse
    {
        $choices = OnlinePage::enabledChoices($organization);
        $data = $request->validate([
            'type' => ['required', Rule::in(array_values(array_intersect($choices, ['rent', 'event', 'buy', 'test_drive', 'trial', 'visit', 'quote', 'callback'])))],
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'website' => ['nullable', 'max:0'],
            'carte' => ['nullable', 'string', 'max:120'],
            'store_id' => ['nullable', 'integer'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'resource_id' => ['nullable', 'integer'],
            'category' => ['nullable', Rule::in(array_keys(BookableResource::CATEGORIES))],
            'with_driver' => ['nullable', 'boolean'],
            'vehicles_count' => ['nullable', 'integer', 'min:1', 'max:50'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        ['card' => $card] = $this->intake($organization, $data, $desk);

        return redirect('/rdv/'.$organization->slug.($card ? '?carte='.$card->slug : ''))->with('online_sent', $data['type'] === 'callback'
            ? 'Merci ! Un conseiller vous écrit sur WhatsApp très vite.'
            : 'Demande reçue ! L’équipe vous répond sur WhatsApp.');
    }

    /**
     * Moteur commun du lien public et des tunnels de vente : fiche client
     * (ou carte digitale), demande du bon type avec son étape, tâche « À faire ».
     *
     * @param  array<string, mixed>  $data
     * @return array{customer: Customer, request: ?VehicleRequest, card: ?DigitalCard}
     */
    public function intake(Organization $organization, array $data, RentalDesk $desk, string $origin = 'Lien en ligne', string $acquisition = 'lien'): array
    {
        $request2 = null;
        $phone = PhoneNormalizer::normalize($data['phone']) ?? throw ValidationException::withMessages(['phone' => 'Numéro WhatsApp invalide.']);
        $choice = OnlinePage::CHOICES[$data['type']];
        $stage = OnlinePage::STAGES[$choice['stage']];
        $store = $organization->stores()->whereKey($data['store_id'] ?? 0)->first() ?? $organization->stores()->orderBy('id')->firstOrFail();
        $owner = $organization->users()->orderBy('id')->firstOrFail();
        $vehicle = filled($data['resource_id'] ?? null) ? BookableResource::where('organization_id', $organization->id)->find($data['resource_id']) : null;
        $summary = trim($choice['label']
            .($vehicle ? " · {$vehicle->name}" : '')
            .(filled($data['starts_at'] ?? null) ? ' · '.Carbon::parse($data['starts_at'])->locale('fr')->translatedFormat('j M Y H\hi') : '')
            .(filled($data['ends_at'] ?? null) ? ' → '.Carbon::parse($data['ends_at'])->locale('fr')->translatedFormat('j M H\hi') : '')
            .(filled($data['vehicles_count'] ?? null) ? " · {$data['vehicles_count']} véhicule(s)" : '')
            .(! empty($data['with_driver']) ? ' · avec chauffeur' : ''));
        $note = trim("{$origin} · étape {$stage} : {$summary}".(filled($data['message'] ?? null) ? "\n".$data['message'] : ''));

        // Carte digitale (?carte=) : même service que le formulaire de la carte (prospect au nom du commercial, tâche).
        $card = $this->card($organization, $data['carte'] ?? null);
        if ($card) {
            $customer = DigitalCards::receiveContact($card, trim($data['name']), $phone, $note, false)->fresh()->customer;
        } else {
            $customer = $desk->customerFor($owner, $store->id, null, $data['name'], $phone);
            $customer->forceFill(['acquisition_source' => $customer->acquisition_source ?? $acquisition, 'acquired_at' => $customer->acquired_at ?? now()])->save();
        }

        if (in_array($data['type'], ['rent', 'event', 'buy', 'test_drive'], true)) {
            $request2 = $desk->createRequest($owner, [
                'store_id' => $store->id, 'customer_id' => $customer->id, 'source' => 'online',
                'need' => in_array($data['type'], ['buy', 'test_drive'], true) ? 'buy' : 'rent',
                'purpose' => $data['type'] === 'event' ? 'event' : null,
                'category' => $data['category'] ?? null, 'resource_id' => $vehicle?->id,
                'starts_at' => $data['starts_at'] ?? null, 'ends_at' => $data['ends_at'] ?? null,
                'with_driver' => (bool) ($data['with_driver'] ?? false), 'notes' => $note,
            ]);
            $request2->forceFill(['created_by' => null])->save();

            if ($vehicle && in_array($data['type'], ['buy', 'test_drive'], true)) {
                $sale = VehicleSale::create(['organization_id' => $organization->id, 'store_id' => $store->id, 'resource_id' => $vehicle->id, 'customer_id' => $customer->id,
                    'status' => $data['type'] === 'test_drive' && filled($data['starts_at'] ?? null) ? 'test_drive' : 'interested',
                    'test_drive_at' => $data['type'] === 'test_drive' ? ($data['starts_at'] ?? null) : null, 'notes' => $note]);
                $request2->update(['vehicle_sale_id' => $sale->id]);
            }
        }

        if (! $card) {
            $task = Task::open([
                'organization_id' => $organization->id, 'store_id' => $store->id, 'customer_id' => $customer->id,
                'kind' => 'online_request', 'title' => "{$origin} · {$stage} : {$choice['label']}", 'details' => mb_substr($note, 0, 500),
            ]);
        }

        return ['customer' => $customer, 'request' => $request2, 'card' => $card];
    }

    // --- Paramètres › Ma page en ligne ---

    public function settings(Request $request): Response
    {
        $organization = $request->user()->organization;

        return Inertia::render('Settings/OnlinePage', [
            'enabled' => OnlinePage::isEnabled($organization),
            'available' => collect(OnlinePage::available($organization))->map(fn ($k) => ['key' => $k, ...OnlinePage::CHOICES[$k], 'stage_label' => OnlinePage::STAGES[OnlinePage::CHOICES[$k]['stage']]])->values(),
            'selected' => OnlinePage::enabledChoices($organization),
            // Belyah Pro : le lien à partager est la vitrine Belyah (réservation, chat), pas la page /rdv du logiciel.
            'url' => $organization->isBelyah() ? rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug : $organization->bookingUrl(),
            'rideUrl' => $organization->hasModule('location') ? url("/rdv/{$organization->slug}/course") : null,
            'name' => $organization->name,
            'marketplace' => [
                'listed' => (bool) $organization->marketplace_listed,
                'description' => (string) $organization->marketplace_description,
                'slogan' => (string) $organization->marketplace_slogan,
                'problem' => (string) $organization->marketplace_problem,
                'logo_url' => MarketplaceController::publicUrl($organization->marketplace_logo),
                'items' => CatalogItem::where('organization_id', $organization->id)->where('active', true)->orderBy('type')->orderBy('name')->limit(60)->get()
                    ->map(fn (CatalogItem $i) => ['id' => $i->id, 'name' => $i->name, 'type' => $i->type, 'image_url' => MarketplaceController::publicUrl($i->image_path)]),
                'country' => $organization->country ?: 'GA',
                'countries' => Organization::COUNTRIES,
                'cities' => $organization->stores()->whereNotNull('city')->pluck('city')->unique()->values(),
                'stats' => MarketplaceStats::forOrganization($organization->id),
                'events' => MarketplaceEvent::where('organization_id', $organization->id)->upcoming()->with('registrations')->orderBy('starts_at')->get()
                    ->map(fn (MarketplaceEvent $e) => [
                        'id' => $e->id, 'title' => $e->title, 'starts_at' => $e->starts_at->format('Y-m-d H:i'), 'venue' => $e->venue, 'city' => $e->city,
                        'price' => $e->price, 'capacity' => $e->capacity, 'places_left' => $e->placesLeft(),
                        'registrations' => $e->registrations->map(fn ($r) => ['id' => $r->id, 'name' => $r->name, 'phone' => $r->phone, 'seats' => $r->seats])->values(),
                    ]),
                'deals' => MarketplaceDeal::where('organization_id', $organization->id)->where('ends_on', '>=', today()->toDateString())->orderBy('starts_on')->get()
                    ->map(fn (MarketplaceDeal $d) => ['id' => $d->id, 'title' => $d->title, 'price' => $d->price, 'old_price' => $d->old_price, 'starts_on' => $d->starts_on->toDateString(), 'ends_on' => $d->ends_on->toDateString(), 'item' => $d->catalogItem?->name, 'views' => (int) $d->views, 'skips' => (int) $d->skips, 'opens' => (int) $d->opens, 'saves' => (int) $d->saves]),
                'url' => rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug,
            ],
        ]);
    }

    public function saveSettings(Request $request): RedirectResponse
    {
        $organization = $request->user()->organization;
        $data = $request->validate(['enabled' => ['boolean'], 'choices' => ['array'], 'choices.*' => [Rule::in(OnlinePage::available($organization))]]);
        $organization->forceFill(['online_page' => ['enabled' => (bool) ($data['enabled'] ?? false), 'choices' => array_values($data['choices'] ?? [])]])->save();
        Audit::record('settings.online_page', $organization, 'Ma page en ligne mise à jour', $data);

        return back()->with('success', 'Votre page en ligne est à jour.');
    }

    /** Ma vitrine ConnectlyX : apparaître dans l'annuaire, présentation, pays. */
    public function saveMarketplace(Request $request): RedirectResponse
    {
        $organization = $request->user()->organization;
        $data = $request->validate([
            'listed' => ['boolean'],
            'slogan' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:600'],
            'problem' => ['nullable', 'string', 'max:600'],
            'country' => ['required', Rule::in(array_keys(Organization::COUNTRIES))],
            'logo' => ['nullable', 'image', 'max:3072'],
        ]);

        if ($request->hasFile('logo')) {
            $old = $organization->marketplace_logo;
            $organization->marketplace_logo = $request->file('logo')->store("vitrines/{$organization->id}", 'public');
            if ($old) {
                Storage::disk('public')->delete($old);
            }
        }

        $organization->forceFill([
            'marketplace_listed' => (bool) ($data['listed'] ?? false),
            'marketplace_slogan' => $data['slogan'] ?? null,
            'marketplace_description' => $data['description'] ?? null,
            'marketplace_problem' => $data['problem'] ?? null,
            'country' => $data['country'],
        ])->save();
        Audit::record('settings.marketplace', $organization, 'Vitrine ConnectlyX mise à jour', collect($data)->except('logo')->all());

        return back()->with('success', $organization->marketplace_listed ? 'Votre vitrine est publiée sur ConnectlyX.' : 'Votre vitrine est enregistrée (non publiée).');
    }

    /** Affiche A4 imprimable avec le QR de la vitrine ConnectlyX. */
    public function poster(Request $request): Response
    {
        $organization = $request->user()->organization;

        return Inertia::render('Settings/MarketplacePoster', [
            'name' => $organization->name,
            'slogan' => $organization->marketplace_slogan,
            'url' => rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug,
            'logo_url' => MarketplaceController::publicUrl($organization->marketplace_logo),
        ]);
    }

    /** Événement ConnectlyX : date, lieu, prix, places ; les inscriptions arrivent depuis la marketplace. */
    public function storeEvent(Request $request): RedirectResponse
    {
        $organization = $request->user()->organization;
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:2000'],
            'starts_at' => ['required', 'date', 'after:now'],
            'venue' => ['nullable', 'string', 'max:160'],
            'city' => ['required', 'string', 'max:80'],
            'price' => ['nullable', 'integer', 'min:0'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'image' => ['nullable', 'image', 'max:3072'],
        ], ['title.required' => 'Donnez un titre à votre événement.', 'starts_at.after' => 'La date doit être à venir.', 'city.required' => 'Indiquez la ville.']);

        $event = MarketplaceEvent::create([...collect($data)->except('image')->all(), 'organization_id' => $organization->id]);
        if ($request->hasFile('image')) {
            $event->update(['image_path' => $request->file('image')->store("vitrines/{$organization->id}/evenements", 'public')]);
        }
        Audit::record('settings.marketplace_event', $organization, 'Événement ConnectlyX publié : '.$data['title'], collect($data)->except('image')->all());

        return back()->with('success', 'Événement publié sur ConnectlyX.');
    }

    public function destroyEvent(Request $request, MarketplaceEvent $event): RedirectResponse
    {
        abort_unless($event->organization_id === $request->user()->organization_id, 404);
        if ($event->image_path) {
            Storage::disk('public')->delete($event->image_path);
        }
        $event->delete();

        return back()->with('success', 'Événement retiré.');
    }

    /** Bon plan du jour ConnectlyX : offre limitée (au plus 30 jours). */
    public function storeDeal(Request $request): RedirectResponse
    {
        $organization = $request->user()->organization;
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:300'],
            'catalog_item_id' => ['nullable', 'integer', Rule::exists('catalog_items', 'id')->where('organization_id', $organization->id)],
            'price' => ['nullable', 'integer', 'min:0'],
            'old_price' => ['nullable', 'integer', 'min:0', 'gt:price'],
            'starts_on' => ['required', 'date', 'after_or_equal:today'],
            'ends_on' => ['required', 'date', 'after_or_equal:starts_on', 'before_or_equal:'.today()->addDays(30)->toDateString()],
        ], ['title.required' => 'Donnez un titre à votre bon plan.', 'ends_on.before_or_equal' => 'Un bon plan dure 30 jours au plus.', 'old_price.gt' => 'Le prix habituel doit être plus élevé que le prix du bon plan.']);

        MarketplaceDeal::create([...$data, 'organization_id' => $organization->id]);
        Audit::record('settings.marketplace_deal', $organization, 'Bon plan ConnectlyX publié : '.$data['title'], $data);

        return back()->with('success', 'Bon plan publié sur ConnectlyX.');
    }

    public function destroyDeal(Request $request, MarketplaceDeal $deal): RedirectResponse
    {
        abort_unless($deal->organization_id === $request->user()->organization_id, 404);
        $deal->delete();

        return back()->with('success', 'Bon plan retiré.');
    }

    /** Photo d'une prestation ou d'un produit (vitrine ConnectlyX) ; sans fichier = retirer la photo. */
    public function saveItemPhoto(Request $request, CatalogItem $item): RedirectResponse
    {
        abort_unless($item->organization_id === $request->user()->organization_id, 404);
        $request->validate(['photo' => ['nullable', 'image', 'max:3072']]);

        if ($item->image_path) {
            Storage::disk('public')->delete($item->image_path);
        }
        $item->forceFill(['image_path' => $request->file('photo')?->store("vitrines/{$item->organization_id}/catalogue", 'public')])->save();

        return back()->with('success', $item->image_path ? "Photo de « {$item->name} » enregistrée." : "Photo de « {$item->name} » retirée.");
    }

    public function card(Organization $organization, mixed $slug): ?DigitalCard
    {
        if (! is_string($slug) || $slug === '' || ! class_exists(DigitalCard::class)) {
            return null;
        }

        return DigitalCard::where('organization_id', $organization->id)->where('slug', $slug)->where('is_active', true)->with('organization', 'user')->first();
    }
}
