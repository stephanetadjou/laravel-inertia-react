<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Purchase;
use App\Services\DealSuggestions;
use App\Services\MarketplaceStats;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * « Ma vitrine » (Belyah Pro) : ce que la vitrine Belyah rapporte, sur 30 jours,
 * comparé aux 30 jours d'avant. Vues, clics WhatsApp et réservation, demandes,
 * rendez-vous pris en ligne et chiffre d'affaires encaissé sur ces rendez-vous.
 * Les réglages de la vitrine restent dans OnlinePageController (onglet « Ma page »).
 */
class VitrineController extends Controller
{
    public function index(Request $request): Response
    {
        $organization = $request->user()->organization;

        return Inertia::render('Vitrine/Index', [
            'vitrine' => [
                'listed' => (bool) $organization->marketplace_listed,
                'url' => rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug,
                'incomplete' => (bool) $organization->marketplace_listed && (blank($organization->marketplace_slogan) || blank($organization->marketplace_logo)),
            ],
            'current' => self::summary($organization, 0),
            'previous' => self::summary($organization, 30),
            'daily' => self::daily($organization->id),
            // Bons plans suggérés sur les demi-journées creuses : voir l'agenda, modifier ou publier tel quel.
            'suggestions' => $request->user()->canManageOrganization() ? DealSuggestions::forOrganization($organization) : [],
        ]);
    }

    /** Carte de l'Accueil : la vitrine sur 7 jours. */
    public static function week(Organization $organization): array
    {
        $stats = MarketplaceStats::forOrganization($organization->id, 7);

        return $stats + ['rdv' => self::onlineAppointments($organization, today()->subDays(6), now())->count()];
    }

    /** @return array<string, int> chiffres d'une fenêtre de 30 jours, décalée de $offset jours dans le passé */
    private static function summary(Organization $organization, int $offset): array
    {
        $from = today()->subDays($offset + 29);
        $to = today()->subDays($offset)->endOfDay();

        $totals = DB::table('marketplace_stats')->where('organization_id', $organization->id)
            ->whereBetween('day', [$from->toDateString(), $to->toDateString()])
            ->groupBy('type')->selectRaw('type, sum(count) as total')->pluck('total', 'type');

        $rdv = self::onlineAppointments($organization, $from, $to);
        $purchaseIds = (clone $rdv)->whereNotNull('purchase_id')->pluck('purchase_id');

        return [
            'view' => (int) ($totals['view'] ?? 0),
            'whatsapp' => (int) ($totals['whatsapp'] ?? 0),
            'booking' => (int) ($totals['booking'] ?? 0),
            'contact' => (int) ($totals['contact'] ?? 0),
            'rdv' => (clone $rdv)->count(),
            'honored' => (clone $rdv)->where('status', 'honored')->count(),
            'revenue' => (int) Purchase::whereIn('id', $purchaseIds)->sum('amount'),
        ];
    }

    /** @return list<array{day: string, view: int, whatsapp: int, booking: int}> */
    private static function daily(int $organizationId): array
    {
        $rows = DB::table('marketplace_stats')->where('organization_id', $organizationId)
            ->where('day', '>=', today()->subDays(29)->toDateString())
            ->get(['day', 'type', 'count']);

        return collect(range(29, 0))->map(function (int $ago) use ($rows) {
            $day = today()->subDays($ago)->toDateString();
            $of = fn (string $type) => (int) $rows->where('day', $day)->where('type', $type)->sum('count');

            return ['day' => $day, 'view' => $of('view'), 'whatsapp' => $of('whatsapp'), 'booking' => $of('booking')];
        })->all();
    }

    private static function onlineAppointments(Organization $organization, $from, $to)
    {
        return Appointment::query()
            ->whereHas('store', fn ($s) => $s->where('organization_id', $organization->id))
            ->where('source', 'online')
            ->whereBetween('created_at', [$from, $to]);
    }
}
