<?php

namespace App\Http\Middleware;

use App\Http\Controllers\OfferController;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Entreprise suspendue depuis le back-office plateforme : ses utilisateurs
 * ne voient plus qu'une page « compte suspendu » (déconnexion possible).
 * Les super-admins ClientlyX gardent l'accès à /admin.
 */
class EnsureOrganizationActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $organization = $user?->organization;

        // Belyah Pro, essai terminé sans paiement : seuls l'offre, la vitrine et le compte restent ouverts.
        if ($organization?->toolsLocked() && ! $organization->isSuspended() && ! $request->routeIs('logout')
            && ! $request->is('settings/offre*', 'vitrine*', 'settings/online-page*', 'settings/marketplace*', 'profile*', 'acces*', 'pont/*', 'admin', 'admin/*', 'logout')
            && $request->isMethod('GET') && ! ($request->expectsJson() && ! $request->header('X-Inertia'))) {
            return redirect('/settings/offre')->with('error', OfferController::hadTrial($organization)
                ? 'Votre essai est terminé : votre vitrine reste en ligne. Choisissez votre offre pour retrouver vos outils.'
                : 'Démarrez vos 7 jours d’essai gratuit pour ouvrir l’agenda, la caisse, les rappels WhatsApp et l’assistant IA.');
        }

        if (! $organization?->isSuspended()
            || $request->routeIs('logout')
            || ($user->isPlatformAdmin() && $request->is('admin', 'admin/*'))) {
            return $next($request);
        }

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['message' => 'Le compte de votre entreprise est suspendu.'], 403);
        }

        return Inertia::render('Suspended', [
            'organization' => $organization->name,
            'reason' => $organization->suspension_reason,
            'contact' => config('services.menentia.support_email'),
        ])->toResponse($request)->setStatusCode(403);
    }
}
