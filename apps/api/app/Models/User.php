<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

#[Fillable(['name', 'email',
    'phone', 'password', 'organization_id', 'role_id', 'brand_id', 'store_id', 'referral_code', 'locale'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /** Commercial : ne voit que les fiches dont il est responsable, et ses chiffres (module « prospects »). */
    public function ownRecordsOnly(): bool
    {
        return (bool) ($this->role?->own_records_only ?? false) && ! $this->canManageOrganization();
    }

    /** Code de parrainage du commercial (créé à la première demande). */
    public function referralCode(): string
    {
        if (blank($this->referral_code)) {
            do {
                $code = strtoupper(Str::random(6));
            } while (static::where('referral_code', $code)->exists());
            $this->forceFill(['referral_code' => $code])->save();
        }

        return (string) $this->referral_code;
    }

    /** Super-admin ClientlyX : accès au back-office plateforme (/admin). Jamais attribuable depuis une entreprise. */
    public function isPlatformAdmin(): bool
    {
        return (bool) $this->is_platform_admin;
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function managedStore(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }

    /**
     * Le rôle de l'utilisateur donne accès à la gestion de l'organisation
     * (marques, boutiques, utilisateurs, rôles) — configurable par rôle,
     * plus seulement les deux rôles historiques super_admin/admin.
     */
    public function canManageOrganization(): bool
    {
        return $this->role?->can_manage_organization ?? false;
    }

    /** Peut déposer et annuler des imports de ventes. */
    public function canImport(): bool
    {
        return $this->canManageOrganization() || ($this->role?->can_import ?? false);
    }

    /**
     * Peut saisir une vente à la main (Ventes › Ajouter une vente). Commerce :
     * les rôles qui importent les ventes ; secteurs sur rendez-vous : toute
     * l'équipe, comme pour l'encaissement d'un rendez-vous.
     */
    public function canRecordSales(): bool
    {
        return $this->canImport() || ! ($this->organization?->sellsProducts() ?? false);
    }

    /** Peut exporter des données (listes de clients, ventes, tableaux). */
    public function canExport(): bool
    {
        return $this->canManageOrganization() || ($this->role?->can_export ?? false);
    }

    /**
     * @return array<int, int>|null Liste d'IDs de boutiques visibles,
     *                              ou null si aucune restriction (org entière).
     */
    public function visibleStoreIds(): ?array
    {
        $scope = $this->role?->scope;

        if ($scope === Role::SCOPE_BRAND) {
            return Store::where('brand_id', $this->brand_id)->pluck('id')->all();
        }

        if ($scope === Role::SCOPE_STORE) {
            return $this->store_id ? [$this->store_id] : [];
        }

        return null;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_platform_admin' => 'boolean',
        ];
    }

    /** E-mail technique d'un compte créé depuis une vitrine Belyah (connexion WhatsApp), sans accès choisi. */
    public const PLACEHOLDER_EMAIL_DOMAIN = '@comptes.fahber.invalid';

    public function hasRealEmail(): bool
    {
        return ! str_ends_with((string) $this->email, self::PLACEHOLDER_EMAIL_DOMAIN);
    }

    /** Le pro a choisi ses identifiants (e-mail ou numéro + mot de passe) pour ouvrir le logiciel. */
    public function hasLoginAccess(): bool
    {
        return $this->hasRealEmail() || filled($this->phone);
    }
}
