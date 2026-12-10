<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\PhoneNormalizer;
use App\Support\BrandContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(Request $request): RedirectResponse|\Symfony\Component\HttpFoundation\Response
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'max:190'],
            'password' => ['required', 'string'],
        ], ['email.required' => 'Indiquez votre e-mail ou votre numéro.']);

        // E-mail, ou numéro choisi à la création de l'accès Belyah Pro.
        $login = trim($data['email']);
        $credentials = str_contains($login, '@')
            ? ['email' => $login, 'password' => $data['password']]
            : ['phone' => PhoneNormalizer::normalize($login) ?? '-', 'password' => $data['password']];

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors([
                'email' => __('Identifiants incorrects.'),
            ])->onlyInput('email');
        }

        $request->session()->regenerate();

        // Marque de l'entreprise différente de celle de la page de connexion (ex. un pro Belyah
        // connecté depuis une page ClientlyX) : rechargement complet, pour le titre, le logo et l'icône.
        $target = redirect()->intended(route('dashboard.index'))->getTargetUrl();
        if ($request->header('X-Inertia') && Auth::user()->organization?->brandKey() !== BrandContext::fromHost($request)) {
            return Inertia::location($target);
        }

        return redirect()->to($target);
    }

    public function destroy(Request $request): RedirectResponse
    {
        // Garder l'habillage de la marque (Belyah Pro) sur la page de connexion.
        $brand = BrandContext::current($request);
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login', $brand === 'belyah' && BrandContext::fromHost($request) !== 'belyah' ? ['marque' => 'belyah'] : []);
    }
}
