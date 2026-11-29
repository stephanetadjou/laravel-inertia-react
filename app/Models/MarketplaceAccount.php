<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Compte ConnectlyX d'une personne : numéro WhatsApp vérifié, ses entreprises (pages). */
class MarketplaceAccount extends Model
{
    protected $fillable = ['phone', 'name', 'verified_at', 'last_login_at'];

    protected function casts(): array
    {
        return ['verified_at' => 'datetime', 'last_login_at' => 'datetime'];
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
