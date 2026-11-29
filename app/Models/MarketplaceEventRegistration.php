<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Inscription à un événement ConnectlyX (nom + numéro WhatsApp). */
class MarketplaceEventRegistration extends Model
{
    protected $fillable = ['marketplace_event_id', 'customer_id', 'name', 'phone', 'seats'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(MarketplaceEvent::class, 'marketplace_event_id');
    }
}
