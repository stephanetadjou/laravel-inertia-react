<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\PhoneNormalizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pont belyah.com → Belyah Pro. Le lien à usage unique créé par
 * FahberManageController::bridge mène :
 * - à la page « Créer mon accès » si le pro n'a pas encore d'identifiants
 *   (e-mail ou numéro + mot de passe), puis à Mon offre (essai ou souscription) ;
 * - sinon à la page de connexion (session déjà ouverte : directement au logiciel).
 */
class BelyahBridgeController extends Controller
{
    public const CACHE_PREFIX = 'belyah-bridge:';

    public const MINUTES = 2;

    private const SESSION_KEY = 'belyah_access_user';

    public function __invoke(Request $request, string $token): RedirectResponse
    {
        $userId = Cache::pull(self::CACHE_PREFIX.hash('sha256', $token));
        $user = $userId ? User::find($userId) : null;
        if ($user === null) {
            return redirect()->route('login')->with('error', 'Ce lien a expiré : rouvrez « Gérer mon activité » depuis Belyah.');
        }
        if (Auth::id() === $user->id) {
            return redirect()->route('dashboard.index');
        }
        $brand = $user->organization?->brandKey() === 'belyah' ? ['marque' => 'belyah'] : [];
        if ($user->hasLoginAccess()) {
            return redirect()->route('login', $brand)->with('success', 'Connectez-vous avec votre e-mail ou votre numéro et votre mot de passe.');
        }

        $request->session()->put(self::SESSION_KEY, $user->id);

        return redirect()->route('belyah.access', $brand);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $user = $this->pending($request) ?? abort(403, 'Ouvrez « Gérer mon activité » depuis votre espace Belyah.');

        return Inertia::render('Auth/Access', ['name' => $user->name, 'business' => $user->organization?->name]);
    }

    public function store(Request $request): \Symfony\Component\HttpFoundation\Response
    {
        $user = $this->pending($request) ?? abort(403, 'Ouvrez « Gérer mon activité » depuis votre espace Belyah.');
        $data = $request->validate([
            'login' => ['required', 'string', 'max:190'],
            'password' => ['required', 'confirmed', Password::defaults()],
        ], ['login.required' => 'Indiquez votre e-mail ou votre numéro.']);

        $login = trim($data['login']);
        if (str_contains($login, '@')) {
            $request->validate(['login' => ['email:rfc', 'unique:users,email']], ['login.email' => 'E-mail invalide.', 'login.unique' => 'Cet e-mail est déjà utilisé.']);
            $user->forceFill(['email' => mb_strtolower($login)]);
        } else {
            $phone = PhoneNormalizer::normalize($login) ?? throw ValidationException::withMessages(['login' => 'Numéro invalide : attendu '.PhoneNormalizer::EXPECTED_FORMAT.'.']);
            if (User::where('phone', $phone)->whereKeyNot($user->id)->exists()) {
                throw ValidationException::withMessages(['login' => 'Ce numéro est déjà utilisé.']);
            }
            $user->forceFill(['phone' => $phone]);
        }
        $user->forceFill(['password' => $data['password']])->save();

        $request->session()->forget(self::SESSION_KEY);
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        $request->session()->flash('success', 'Votre accès est créé : choisissez l’essai gratuit ou votre offre.');

        // Rechargement complet : la page s'affiche avec la marque de l'entreprise (titre, logo, icône).
        return Inertia::location(route('settings.offer'));
    }

    private function pending(Request $request): ?User
    {
        $user = User::find($request->session()->get(self::SESSION_KEY));

        return $user !== null && ! $user->hasLoginAccess() ? $user : null;
    }
}
