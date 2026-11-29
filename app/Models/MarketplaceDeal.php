<?php

namespace App\Models;

use App\Http\Controllers\Api\MarketplaceController;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Bon plan ConnectlyX : offre limitée dans le temps d'une entreprise. */
class MarketplaceDeal extends Model
{
    protected $fillable = ['organization_id', 'catalog_item_id', 'title', 'description', 'price', 'old_price', 'starts_on', 'ends_on'];

    protected function casts(): array
    {
        return ['starts_on' => 'date', 'ends_on' => 'date', 'price' => 'integer', 'old_price' => 'integer'];
    }

    /** Valable aujourd'hui (whereDate : portable SQLite, MySQL, PostgreSQL). */
    public function scopeActive(Builder $query): Builder
    {
        $today = today()->toDateString();

        return $query->whereDate('starts_on', '<=', $today)->whereDate('ends_on', '>=', $today);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function catalogItem(): BelongsTo
    {
        return $this->belongsTo(CatalogItem::class);
    }

    /** @return array<string, mixed> forme publique (API ConnectlyX) */
    public function toPublic(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'price' => $this->price,
            'old_price' => $this->old_price,
            'ends_on' => $this->ends_on->toDateString(),
            'item' => $this->catalogItem?->name,
            'image_url' => MarketplaceController::publicUrl($this->catalogItem?->image_path),
        ];
    }
}
