<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Api\TipController as PublicTips;
use App\Http\Controllers\Controller;
use App\Models\MarketplaceTip;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Back-office plateforme › Conseils des pros à relire avant publication sur
 * Belyah (qualité, pas de publicité déguisée, pas d'allégation de santé).
 */
class TipController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status', MarketplaceTip::STATUS_PENDING);

        return Inertia::render('Admin/Tips', [
            'status' => $status,
            'counts' => MarketplaceTip::whereNotNull('organization_id')->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
            'tips' => MarketplaceTip::whereNotNull('organization_id')->where('status', $status)->with('organization')->latest('updated_at')->limit(100)->get()
                ->map(fn (MarketplaceTip $t) => [...PublicTips::payload($t), 'status' => $t->status, 'review_note' => $t->review_note])->values(),
        ]);
    }

    public function update(Request $request, MarketplaceTip $tip): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in([MarketplaceTip::STATUS_PUBLISHED, MarketplaceTip::STATUS_REJECTED])],
            'review_note' => ['nullable', 'string', 'max:255', Rule::requiredIf($request->input('status') === MarketplaceTip::STATUS_REJECTED)],
        ], [], ['review_note' => 'motif']);

        $tip->update([
            'status' => $data['status'], 'review_note' => $data['review_note'] ?? null,
            'published_at' => $data['status'] === MarketplaceTip::STATUS_PUBLISHED ? ($tip->published_at ?? now()) : $tip->published_at,
        ]);

        return back()->with('success', $data['status'] === MarketplaceTip::STATUS_PUBLISHED ? 'Conseil publié.' : 'Conseil refusé.');
    }
}
