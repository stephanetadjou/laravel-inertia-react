<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MarketplaceClaim;
use App\Services\MarketplaceClaims;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Back-office plateforme › Revendications de vitrines créées par Belyah :
 * l'équipe appelle le numéro de la fiche avant de confier la vitrine au pro.
 */
class ClaimController extends Controller
{
    private const STATUSES = ['pending', 'approved', 'rejected'];

    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), self::STATUSES, true) ? $request->query('status') : 'pending';

        return Inertia::render('Admin/Claims', [
            'status' => $status,
            'counts' => MarketplaceClaim::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
            'claims' => MarketplaceClaim::where('status', $status)->with('organization.stores:id,organization_id,booking_phone,city')
                ->latest('id')->limit(100)->get()->map(fn (MarketplaceClaim $c) => [
                    'id' => $c->id,
                    'created_at' => $c->created_at?->toIso8601String(),
                    'name' => $c->name,
                    'phone' => $c->phone,
                    'role' => MarketplaceClaim::ROLES[$c->role] ?? $c->role,
                    'message' => $c->message,
                    'business' => $c->organization?->name,
                    'slug' => $c->organization?->slug,
                    // Numéro de la fiche (source publique) : il doit correspondre, ou l'équipe l'appelle pour vérifier.
                    'listed_phone' => $c->organization?->stores->first()?->booking_phone,
                    'same_phone' => $c->organization?->stores->contains(fn ($s) => preg_replace('/\D/', '', (string) $s->booking_phone) === $c->phone),
                ]),
        ]);
    }

    public function update(Request $request, MarketplaceClaim $claim, MarketplaceClaims $claims): RedirectResponse
    {
        $data = $request->validate(['decision' => ['required', 'in:approve,reject']]);
        abort_unless($claim->status === 'pending', 409, 'Demande déjà traitée.');

        if ($data['decision'] === 'approve') {
            $claims->approve($claim);

            return back()->with('success', 'Vitrine confiée à '.$claim->name.' : il se connecte sur Belyah avec son numéro WhatsApp.');
        }
        $claims->reject($claim);

        return back()->with('success', 'Demande refusée.');
    }
}
