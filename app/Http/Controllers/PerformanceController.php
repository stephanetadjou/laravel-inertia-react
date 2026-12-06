<?php

namespace App\Http\Controllers;

use App\Models\Purchase;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * « Performance » (Belyah Pro) : le tableau de bord des ventes d'une journée, d'une semaine
 * ou d'un mois. CA encaissé, ventes, panier moyen, CA prestations / produits, top 5 des
 * prestations, répartition par moyen de paiement et tableau complet par prestation et produit.
 * Lecture seule des tickets valides (purchases) et de leurs lignes (purchase_items).
 */
class PerformanceController extends Controller
{
    public const PERIODS = ['day', 'week', 'month'];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $storeIds = $user->organization->stores()->pluck('id');
        $period = in_array($request->query('period'), self::PERIODS, true) ? (string) $request->query('period') : 'day';

        $sales = fn () => DB::table('purchases')->whereIn('store_id', $storeIds)->where('status', 'valid')->where('type', 'sale');

        // Jour affiché : celui demandé, sinon le dernier jour avec des ventes (jamais dans le futur).
        $requested = rescue(fn () => $request->filled('date') ? Carbon::parse((string) $request->query('date')) : null, null, false);
        $last = $sales()->where('purchased_at', '<=', now())->max('purchased_at');
        $date = ($requested ?? ($last ? Carbon::parse($last) : today()))->startOfDay();

        [$from, $to] = match ($period) {
            'week' => [$date->copy()->startOfWeek(), $date->copy()->endOfWeek()],
            'month' => [$date->copy()->startOfMonth(), $date->copy()->endOfMonth()],
            default => [$date->copy(), $date->copy()->endOfDay()],
        };

        $tickets = $sales()->whereBetween('purchased_at', [$from, $to]);
        $count = (clone $tickets)->count();
        $revenue = (int) (clone $tickets)->sum('amount');

        $lines = DB::table('purchase_items')
            ->join('purchases', 'purchases.id', '=', 'purchase_items.purchase_id')
            ->whereIn('purchases.store_id', $storeIds)->where('purchases.status', 'valid')->where('purchases.type', 'sale')
            ->whereBetween('purchases.purchased_at', [$from, $to])
            ->groupBy('purchase_items.type', 'purchase_items.name')
            ->selectRaw('purchase_items.type as type, purchase_items.name as name, sum(purchase_items.amount) as revenue, sum(purchase_items.quantity) as quantity, count(distinct purchases.id) as tickets')
            ->orderByDesc('revenue')->get()
            ->map(fn ($r) => [
                'type' => $r->type === 'product' ? 'product' : 'service',
                'name' => $r->name,
                'revenue' => (int) $r->revenue,
                'quantity' => (int) $r->quantity,
                'average' => (int) $r->quantity > 0 ? (int) round($r->revenue / $r->quantity) : 0,
            ])->values();

        $byType = fn (string $t) => (int) $lines->where('type', $t)->sum('revenue');
        $withoutLines = max(0, $revenue - $byType('service') - $byType('product'));

        $payments = (clone $tickets)->groupBy('payment_method')
            ->selectRaw('payment_method, count(*) as tickets, sum(amount) as revenue')->get()
            ->map(fn ($r) => ['label' => Purchase::PAYMENT_METHODS[$r->payment_method] ?? 'Non précisé', 'tickets' => (int) $r->tickets, 'revenue' => (int) $r->revenue])
            ->sortByDesc('revenue')->values();

        return Inertia::render('Performance/Index', [
            'period' => $period,
            'date' => $date->toDateString(),
            'range' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'kpis' => [
                'revenue' => $revenue,
                'tickets' => $count,
                'basket' => $count > 0 ? (int) round($revenue / $count) : 0,
                'services' => $byType('service') + $withoutLines,
                'products' => $byType('product'),
            ],
            'lines' => $lines,
            'payments' => $payments,
        ]);
    }
}
