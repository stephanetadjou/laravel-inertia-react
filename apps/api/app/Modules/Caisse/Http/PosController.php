<?php

namespace App\Modules\Caisse\Http;

use App\Http\Controllers\Controller;
use App\Models\CatalogItem;
use App\Models\Customer;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\StaffMember;
use App\Models\Store;
use App\Models\User;
use App\Services\ManualSale;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Écran de caisse en tuiles : prestations et produits du catalogue en photos,
 * ticket à droite, employée par ligne, encaissement en un geste. Le ticket est
 * une vente comme les autres (ManualSale, source « manual ») : fiche client,
 * fidélité, stock, caisse du jour et rapport du soir restent alignés.
 */
class PosController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $this->authorizeUser($request);
        $organization = $user->organization;
        $stores = $this->stores($user);
        $store = $stores->firstWhere('id', $request->integer('store')) ?? $stores->first();
        abort_if($store === null, 404);

        $items = CatalogItem::where('organization_id', $organization->id)->where('active', true)
            ->with(['category:id,name', 'stores:id'])->orderBy('type')->orderBy('name')->get()
            ->filter(fn (CatalogItem $i) => $i->stores->isEmpty() || $i->stores->contains('id', $store->id))
            ->map(fn (CatalogItem $i) => [
                'id' => $i->id, 'type' => $i->type, 'name' => $i->name, 'price' => (int) $i->price,
                'category' => $i->category?->name, 'duration_minutes' => $i->duration_minutes,
                'image_url' => filled($i->image_path) ? '/storage/'.ltrim($i->image_path, '/') : null,
            ])->values();

        $staff = StaffMember::where('organization_id', $organization->id)->where('active', true)
            ->where('store_id', $store->id)
            ->orderBy('name')->get(['id', 'name', 'color']);

        // Ventes du jour au comptoir et par employée (lignes du jour du point de vente).
        $today = PurchaseItem::query()
            ->whereHas('purchase', fn ($q) => $q->where('store_id', $store->id)->whereDate('purchased_at', today()))
            ->get(['staff_member_id', 'amount']);

        return Inertia::render('Cash/Pos', [
            'stores' => $stores->map(fn (Store $s) => ['id' => $s->id, 'name' => $s->name])->values(),
            'store' => $store->id,
            'items' => $items,
            'staff' => $staff,
            'payment_methods' => Purchase::PAYMENT_METHODS,
            'currency' => $organization->currencySymbol(),
            'today' => [
                'total' => (int) Purchase::where('store_id', $store->id)->whereDate('purchased_at', today())->sum('amount'),
                'tickets' => Purchase::where('store_id', $store->id)->whereDate('purchased_at', today())->count(),
                'by_staff' => $staff->map(fn (StaffMember $s) => ['id' => $s->id, 'name' => $s->name, 'total' => (int) $today->where('staff_member_id', $s->id)->sum('amount')])
                    ->filter(fn ($r) => $r['total'] > 0)->sortByDesc('total')->values(),
            ],
        ]);
    }

    public function store(Request $request, ManualSale $sales): RedirectResponse
    {
        $user = $this->authorizeUser($request);
        $organization = $user->organization;

        $data = $request->validate([
            'store_id' => ['required', 'integer', Rule::in($this->stores($user)->pluck('id')->all())],
            'customer_mode' => ['required', Rule::in(['existing', 'new', 'anonymous'])],
            'customer_id' => ['required_if:customer_mode,existing', 'nullable', 'integer'],
            'name' => ['required_if:customer_mode,new', 'nullable', 'string', 'max:255'],
            'phone' => ['required_if:customer_mode,new', 'nullable', 'string', 'max:30'],
            'payment_method' => ['required', Rule::in(array_keys(Purchase::PAYMENT_METHODS))],
            'lines' => ['required', 'array', 'min:1', 'max:50'],
            'lines.*.catalog_item_id' => ['required', 'integer', Rule::exists('catalog_items', 'id')->where('organization_id', $organization->id)],
            'lines.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
            'lines.*.unit_price' => ['required', 'integer', 'min:0', 'max:100000000'],
            'lines.*.discount' => ['nullable', 'integer', 'min:0'],
            'lines.*.staff_member_id' => ['nullable', 'integer', Rule::exists('staff_members', 'id')->where('organization_id', $organization->id)],
        ], [
            'lines.required' => 'Touchez une prestation ou un produit pour l’ajouter au ticket.',
            'payment_method.required' => 'Choisissez le moyen de paiement.',
            'customer_mode.required' => 'Choisissez la cliente : existante, nouvelle ou client de passage.',
            'customer_id.required_if' => 'Choisissez la cliente.',
            'name.required_if' => 'Indiquez le nom de la nouvelle cliente.',
            'phone.required_if' => 'Indiquez le numéro de la nouvelle cliente.',
        ]);

        if ($data['customer_mode'] === 'existing' && ! Customer::where('organization_id', $organization->id)->whereKey($data['customer_id'])->exists()) {
            throw ValidationException::withMessages(['customer_id' => 'Cette cliente est introuvable.']);
        }

        $purchase = $sales->record($user, [
            'customer_mode' => $data['customer_mode'],
            'customer_id' => $data['customer_id'] ?? null,
            'name' => $data['name'] ?? null,
            'phone' => $data['phone'] ?? null,
            'store_id' => $data['store_id'],
            'purchased_at' => now()->toDateTimeString(),
            'payment_method' => $data['payment_method'],
            'lines' => $data['lines'],
        ]);

        return redirect()->route('cash.pos', ['store' => $data['store_id']])
            ->with('success', 'Encaissé : '.number_format((int) $purchase->amount, 0, ',', ' ').' '.$organization->currencySymbol().'.');
    }

    private function authorizeUser(Request $request): User
    {
        $user = $request->user();
        abort_unless($user->canRecordSales(), 403, 'Votre rôle ne permet pas d’encaisser.');
        abort_if($user->organization->sellsProducts(), 404, 'L’écran de caisse fonctionne avec le catalogue de prestations et produits.');

        return $user;
    }

    private function stores(User $user): Collection
    {
        $visible = $user->visibleStoreIds();

        return Store::where('organization_id', $user->organization_id)->where('is_active', true)
            ->when($visible !== null, fn ($q) => $q->whereIn('id', $visible ?: [0]))
            ->orderBy('name')->get(['id', 'name']);
    }
}
