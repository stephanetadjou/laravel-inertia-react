<?php

namespace App\Services;

use App\Models\Purchase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Chiffres de ventes d'un jour, d'une semaine ou d'un mois (Performance et Accueil Belyah Pro) :
 * CA encaissé, ventes, panier moyen, CA prestations / produits, lignes par prestation et produit,
 * moyens de paiement. Lecture seule des tickets valides et de leurs lignes.
 */
class SalesPerformance
{
    public const PERIODS = ['day', 'week', 'month'];

    /** @param  iterable<int>  $storeIds */
    public function __construct(private iterable $storeIds) {}

    /** @return array{0: Carbon, 1: Carbon} */
    public static function range(string $period, Carbon $date): array
    {
        return match ($period) {
            'week' => [$date->copy()->startOfWeek(), $date->copy()->endOfWeek()],
            'month' => [$date->copy()->startOfMonth(), $date->copy()->endOfMonth()],
            default => [$date->copy()->startOfDay(), $date->copy()->endOfDay()],
        };
    }

    /** Même période juste avant : même jour la semaine dernière, semaine ou mois précédent. */
    public static function previous(string $period, Carbon $date): Carbon
    {
        return match ($period) {
            'month' => $date->copy()->subMonthNoOverflow(),
            default => $date->copy()->subWeek(),
        };
    }

    public function lastSaleDate(): ?Carbon
    {
        $last = $this->sales()->where('purchased_at', '<=', now())->max('purchased_at');

        return $last ? Carbon::parse($last)->startOfDay() : null;
    }

    /** @return array{revenue: int, tickets: int, basket: int} */
    public function totals(Carbon $from, Carbon $to): array
    {
        $tickets = $this->sales()->whereBetween('purchased_at', [$from, $to]);
        $count = (clone $tickets)->count();
        $revenue = (int) (clone $tickets)->sum('amount');

        return ['revenue' => $revenue, 'tickets' => $count, 'basket' => $count > 0 ? (int) round($revenue / $count) : 0];
    }

    /** @return array<string, mixed> */
    public function report(Carbon $from, Carbon $to): array
    {
        $totals = $this->totals($from, $to);

        $lines = DB::table('purchase_items')
            ->join('purchases', 'purchases.id', '=', 'purchase_items.purchase_id')
            ->whereIn('purchases.store_id', $this->storeIds)->where('purchases.status', 'valid')->where('purchases.type', 'sale')
            ->whereBetween('purchases.purchased_at', [$from, $to])
            ->groupBy('purchase_items.type', 'purchase_items.name')
            ->selectRaw('purchase_items.type as type, purchase_items.name as name, sum(purchase_items.amount) as revenue, sum(purchase_items.quantity) as quantity')
            ->orderByDesc('revenue')->get()
            ->map(fn ($r) => [
                'type' => $r->type === 'product' ? 'product' : 'service',
                'name' => $r->name,
                'revenue' => (int) $r->revenue,
                'quantity' => (int) $r->quantity,
                'average' => (int) $r->quantity > 0 ? (int) round($r->revenue / $r->quantity) : 0,
            ])->values();

        $byType = fn (string $t) => (int) $lines->where('type', $t)->sum('revenue');
        $withoutLines = max(0, $totals['revenue'] - $byType('service') - $byType('product'));

        $payments = $this->sales()->whereBetween('purchased_at', [$from, $to])->groupBy('payment_method')
            ->selectRaw('payment_method, count(*) as tickets, sum(amount) as revenue')->get()
            ->map(fn ($r) => ['label' => Purchase::PAYMENT_METHODS[$r->payment_method] ?? 'Non précisé', 'tickets' => (int) $r->tickets, 'revenue' => (int) $r->revenue])
            ->sortByDesc('revenue')->values();

        return [
            'kpis' => $totals + ['services' => $byType('service') + $withoutLines, 'products' => $byType('product')],
            'lines' => $lines,
            'payments' => $payments,
        ];
    }

    private function sales()
    {
        return DB::table('purchases')->whereIn('store_id', $this->storeIds)->where('status', 'valid')->where('type', 'sale');
    }
}
