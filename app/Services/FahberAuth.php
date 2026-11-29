<?php

namespace App\Services;

use App\Models\MarketplaceAccount;
use App\Models\MarketplaceSession;
use App\Models\Organization;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Connexion ConnectlyX par code WhatsApp (OTP), sans mot de passe.
 *
 * Le code (4 chiffres, 10 minutes, 5 essais) part d'un modèle WhatsApp
 * d'authentification du numéro de la plateforme (services.fahber.otp_template :
 * {{1}} = code, bouton « copier le code »). Au plus 3 codes par numéro et par
 * 10 minutes. La session est un jeton opaque de 90 jours dont seule
 * l'empreinte est gardée. Les messages de la plateforme (code, confirmation
 * d'entreprise) partent du numéro ConnectlyX, sinon du compte Meta partagé (.env).
 */
class FahberAuth
{
    public const CODE_LENGTH = 4;

    public const CODE_MINUTES = 10;

    public const MAX_ATTEMPTS = 5;

    public const SESSION_DAYS = 90;

    /** Client WhatsApp de la plateforme. */
    public static function whatsapp(): WhatsAppClient
    {
        $store = FahberRelay::storeId() ? Store::find(FahberRelay::storeId()) : null;

        return $store?->canSendWhatsApp() ? $store->whatsappClient() : new WhatsAppClient;
    }

    /** Envoie un code ; renvoie le code seulement en simulation locale (WHATSAPP_DRIVER=log). */
    public function sendCode(string $phone): ?string
    {
        $recent = DB::table('marketplace_otps')->where('phone', $phone)->where('created_at', '>=', now()->subMinutes(10))->count();
        if ($recent >= 3) {
            throw ValidationException::withMessages(['phone' => 'Trop de codes demandés. Réessayez dans quelques minutes.']);
        }

        $code = str_pad((string) random_int(0, 10 ** self::CODE_LENGTH - 1), self::CODE_LENGTH, '0', STR_PAD_LEFT);
        DB::table('marketplace_otps')->insert([
            'phone' => $phone, 'code_hash' => Hash::make($code), 'expires_at' => now()->addMinutes(self::CODE_MINUTES),
            'created_at' => now(), 'updated_at' => now(),
        ]);

        try {
            self::whatsapp()->sendAuthCode($phone, (string) config('services.fahber.otp_template'), self::language('otp'), $code);
        } catch (WhatsAppApiException $e) {
            Log::warning('ConnectlyX : code non envoyé', ['error' => $e->getMessage()]);
            throw ValidationException::withMessages(['phone' => 'Impossible d’envoyer le code sur ce numéro WhatsApp. Vérifiez le numéro.']);
        }

        return WhatsAppClient::simulated() ? $code : null;
    }

    /** Vérifie le code, crée ou retrouve le compte, ouvre une session. Renvoie [compte, jeton]. */
    public function verify(string $phone, string $code, ?string $name): array
    {
        $otp = DB::table('marketplace_otps')->where('phone', $phone)->whereNull('consumed_at')
            ->where('expires_at', '>', now())->latest('id')->first();

        if (! $otp || $otp->attempts >= self::MAX_ATTEMPTS) {
            throw ValidationException::withMessages(['code' => 'Code expiré : demandez-en un nouveau.']);
        }
        if (! Hash::check($code, $otp->code_hash)) {
            DB::table('marketplace_otps')->where('id', $otp->id)->increment('attempts');
            throw ValidationException::withMessages(['code' => 'Code incorrect.']);
        }
        DB::table('marketplace_otps')->where('id', $otp->id)->update(['consumed_at' => now()]);

        return $this->open($phone, $name);
    }

    /** Code WhatsApp exigé (services.fahber.otp_required). */
    public static function otpRequired(): bool
    {
        return (bool) config('services.fahber.otp_required', true);
    }

    /** Connexion avec le seul numéro, quand le code n'est pas exigé. Renvoie [compte, jeton]. */
    public function signInWithoutCode(string $phone, ?string $name): array
    {
        abort_if(self::otpRequired(), 403, 'Code WhatsApp exigé.');

        return $this->open($phone, $name);
    }

    /** Crée ou retrouve le compte et ouvre une session. Renvoie [compte, jeton]. */
    private function open(string $phone, ?string $name): array
    {
        $account = MarketplaceAccount::firstOrNew(['phone' => $phone]);
        if (! $account->exists && blank($name)) {
            throw ValidationException::withMessages(['name' => 'Indiquez votre nom.']);
        }
        $account->fill(['name' => $account->name ?: trim((string) $name), 'verified_at' => $account->verified_at ?? now(), 'last_login_at' => now()])->save();

        $token = Str::random(64);
        $account->sessions()->create(['token_hash' => hash('sha256', $token), 'expires_at' => now()->addDays(self::SESSION_DAYS), 'last_used_at' => now()]);

        return [$account, $token];
    }

    /** Compte de la requête (en-tête Authorization: Bearer …), ou null. */
    public static function account(Request $request): ?MarketplaceAccount
    {
        $token = $request->bearerToken();
        if (! $token) {
            return null;
        }
        $session = MarketplaceSession::where('token_hash', hash('sha256', $token))->where('expires_at', '>', now())->with('account')->first();
        if ($session && ($session->last_used_at === null || $session->last_used_at->lt(now()->subHour()))) {
            $session->forceFill(['last_used_at' => now()])->saveQuietly();
        }

        return $session?->account;
    }

    /**
     * Alerte au gérant sur son WhatsApp (numéro de réservation de l'établissement),
     * par le modèle services.fahber.manager_template : {{1}} entreprise, {{2}} client, {{3}} motif,
     * {{4}} lien de l'espace Gérer, {{5}} lien WhatsApp du client.
     */
    public static function alertManager(?Store $store, string $reason, string $clientName, string $clientPhone): void
    {
        $to = $store?->bookingPhone();
        if ($to === null) {
            return;
        }
        $business = $store->organization?->name ?? $store->name;
        try {
            self::whatsapp()->sendTemplate($to, (string) config('services.fahber.manager_template'), self::language('manager'),
                self::managerParams($business, (string) $store->organization?->slug, $clientName, $clientPhone, $reason));
        } catch (\Throwable $e) {
            Log::warning('ConnectlyX : gérant non prévenu', ['store_id' => $store->id, 'error' => $e->getMessage()]);
        }
    }

    /** Langue d'un modèle ConnectlyX chez Meta : réglage propre au modèle, sinon la langue commune. */
    public static function language(string $template): string
    {
        return (string) (config('services.fahber.'.$template.'_language') ?: config('services.fahber.template_language') ?: 'fr');
    }

    /**
     * Variables du modèle d'alerte au gérant : entreprise, client, motif,
     * lien de l'espace Gérer, lien WhatsApp du client (une variable ne peut pas être vide).
     *
     * @return array<int, string>
     */
    public static function managerParams(string $business, string $slug, string $clientName, string $clientPhone, string $reason): array
    {
        $phone = preg_replace('/\D/', '', $clientPhone) ?? '';
        $manage = rtrim((string) config('services.connectlyx.url'), '/').'/gerer/'.($slug !== '' ? '?s='.$slug : '');

        return [
            $business,
            trim($clientName) !== '' ? trim($clientName) : 'Client',
            Str::limit($reason, 300),
            $manage,
            $phone !== '' ? 'https://wa.me/'.$phone : 'numéro non communiqué',
        ];
    }

    /** Confirmation WhatsApp de l'entreprise créée (modèle services.fahber.created_template : {{1}} nom, {{2}} lien). */
    public static function confirmCreated(MarketplaceAccount $account, Organization $organization): void
    {
        $url = rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.$organization->slug;
        try {
            self::whatsapp()->sendTemplate($account->phone, (string) config('services.fahber.created_template'), self::language('created'), [$organization->name, $url]);
        } catch (\Throwable $e) {
            Log::warning('ConnectlyX : confirmation d’entreprise non envoyée', ['organization_id' => $organization->id, 'error' => $e->getMessage()]);
        }
    }
}
