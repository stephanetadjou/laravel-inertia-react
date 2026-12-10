<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

/** Compteurs quotidiens de Belyah (visites, fiches vues, clics WhatsApp et réservation, contacts). */
class MarketplaceStats
{
    public const TYPES = ['visit', 'view', 'whatsapp', 'booking', 'contact'];

    public static function hit(string $type, ?int $organizationId = null): void
    {
        $day = today()->toDateString();
        $updated = DB::table('marketplace_stats')
            ->where('organization_id', $organizationId)->where('day', $day)->where('type', $type)
            ->increment('count');

        if ($updated === 0) {
            DB::table('marketplace_stats')->insertOrIgnore(['organization_id' => $organizationId, 'day' => $day, 'type' => $type, 'count' => 1]);
        }
    }

    /** Visites de l'accueil aujourd'hui. */
    /** Visites de la page de chaque pro depuis son arrivée sur Belyah (organisation => nombre). */
    public static function views(): array
    {
        return cache()->remember('belyah.views', 300, fn () => DB::table('marketplace_stats')->where('type', 'view')->whereNotNull('organization_id')
            ->groupBy('organization_id')->selectRaw('organization_id, sum(count) as n')->pluck('n', 'organization_id')->map(fn ($n) => (int) $n)->all());
    }

    public static function visitsToday(): int
    {
        return (int) DB::table('marketplace_stats')->whereNull('organization_id')->where('type', 'visit')
            ->where('day', today()->toDateString())->value('count');
    }

    /** @return array<string, int> totaux d'une entreprise sur N jours */
    public static function forOrganization(int $organizationId, int $days = 30): array
    {
        $totals = DB::table('marketplace_stats')->where('organization_id', $organizationId)
            ->where('day', '>=', today()->subDays($days - 1)->toDateString())
            ->groupBy('type')->selectRaw('type, sum(count) as total')->pluck('total', 'type');

        return collect(['view', 'whatsapp', 'booking', 'contact'])->mapWithKeys(fn ($t) => [$t => (int) ($totals[$t] ?? 0)])->all();
    }
}
