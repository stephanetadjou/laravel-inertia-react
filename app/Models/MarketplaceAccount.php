<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Compte Belyah d'une personne : numéro WhatsApp vérifié, ses entreprises (pages). */
class MarketplaceAccount extends Model
{
    /** Vitrines par numéro WhatsApp : évite les fausses vitrines et les doublons dans l'annuaire. */
    public const BUSINESS_LIMIT = 3;

    protected $fillable = ['phone', 'name', 'verified_at', 'last_login_at'];

    public function businessLimit(): int
    {
        return $this->business_limit ?? self::BUSINESS_LIMIT;
    }

    /** Peut encore créer une vitrine (les entreprises déjà créées ne sont jamais retirées). */
    public function canCreateBusiness(): bool
    {
        return $this->organizations()->wherePivot('role', 'owner')->count() < $this->businessLimit();
    }

    protected function casts(): array
    {
        return ['verified_at' => 'datetime', 'last_login_at' => 'datetime', 'business_limit' => 'integer'];
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class, 'marketplace_account_organization')->withPivot('role')->withTimestamps();
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(MarketplaceSession::class);
    }
}
