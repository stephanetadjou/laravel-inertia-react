<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Paiement d'une offre (mois ou année), réglé par Mobile Money et validé par l'équipe dans /admin. */
class SubscriptionPayment extends Model
{
    public const METHODS = ['airtel_money' => 'Airtel Money', 'moov_money' => 'Moov Money'];

    protected $fillable = ['organization_id', 'plan', 'cycle', 'amount', 'reference', 'method', 'status', 'paid_at', 'period_ends_at', 'validated_by'];

    protected function casts(): array
    {
        return ['paid_at' => 'datetime', 'period_ends_at' => 'datetime'];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
