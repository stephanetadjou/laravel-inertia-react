<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

/**
 * Pont belyah.com → Belyah Pro : le lien à usage unique créé par
 * FahberManageController::bridge ouvre le logiciel déjà connecté,
 * sans e-mail ni mot de passe (le pro s'est connecté par WhatsApp).
 */
class BelyahBridgeController extends Controller
{
    public const CACHE_PREFIX = 'belyah-bridge:';

    public const MINUTES = 2;

    public function __invoke(Request $request, string $token): RedirectResponse
    {
        $userId = Cache::pull(self::CACHE_PREFIX.hash('sha256', $token));
        $user = $userId ? User::find($userId) : null;
        if ($user === null) {
            return redirect()->route('login')->with('error', 'Ce lien a expiré : rouvrez « Gérer mon activité » depuis Belyah.');
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return redirect()->route('dashboard.index');
    }
}
