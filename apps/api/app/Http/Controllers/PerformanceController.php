<?php

namespace App\Http\Controllers;

use App\Services\SalesPerformance;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/**
 * « Performance » (Belyah Pro) : le tableau de bord des ventes d'une journée, d'une semaine
 * ou d'un mois (chiffres calculés par App\Services\SalesPerformance).
 */
class PerformanceController extends Controller
{
    public const PERIODS = SalesPerformance::PERIODS;

    public function index(Request $request): Response
    {
        $sales = new SalesPerformance($request->user()->organization->stores()->pluck('id'));
        $period = in_array($request->query('period'), self::PERIODS, true) ? (string) $request->query('period') : 'day';

        // Jour affiché : celui demandé, sinon le dernier jour avec des ventes (jamais dans le futur).
        $requested = rescue(fn () => $request->filled('date') ? Carbon::parse((string) $request->query('date')) : null, null, false);
        $date = ($requested ?? $sales->lastSaleDate() ?? today())->startOfDay();
        [$from, $to] = SalesPerformance::range($period, $date);

        return Inertia::render('Performance/Index', [
            'period' => $period,
            'date' => $date->toDateString(),
            'range' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
        ] + $sales->report($from, $to));
    }
}
