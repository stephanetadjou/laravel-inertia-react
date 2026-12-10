<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Demande d'un pro pour prendre le contrôle d'une vitrine créée par Belyah. */
class MarketplaceClaim extends Model
{
    public const ROLES = ['owner' => 'Propriétaire', 'manager' => 'Gérant(e)', 'employee' => 'Employé(e) mandaté(e)'];

    protected $fillable = ['organization_id', 'name', 'phone', 'role', 'message', 'status', 'certified_at', 'ip', 'decided_at'];

    protected function casts(): array
    {
        return ['certified_at' => 'datetime', 'decided_at' => 'datetime'];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
