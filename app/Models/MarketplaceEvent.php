<?php

namespace App\Models;

use App\Http\Controllers\Api\MarketplaceController;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Événement ConnectlyX publié par une entreprise. */
class MarketplaceEvent extends Model
{
    protected $fillable = ['organization_id', 'title', 'description', 'starts_at', 'venue', 'city', 'price', 'capacity', 'image_path'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'price' => 'integer', 'capacity' => 'integer'];
    }

    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('starts_at', '>=', now()->startOfDay());
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(MarketplaceEventRegistration::class);
    }

    public function seatsTaken(): int
    {
        return (int) ($this->registrations_sum_seats ?? $this->registrations()->sum('seats'));
    }

    public function placesLeft(): ?int
    {
        return $this->capacity ? max(0, $this->capacity - $this->seatsTaken()) : null;
    }

    /** @return array<string, mixed> forme publique (API ConnectlyX) */
    public function toPublic(): array
    {
        $o = $this->organization;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'starts_at' => $this->starts_at->format('Y-m-d\TH:i'),
            'venue' => $this->venue,
            'city' => $this->city,
            'price' => $this->price,
            'capacity' => $this->capacity,
            'places_left' => $this->placesLeft(),
            'image_url' => MarketplaceController::publicUrl($this->image_path),
            'business' => $o ? ['slug' => $o->slug, 'name' => $o->name, 'sector' => $o->sector ?? 'autre', 'logo_url' => MarketplaceController::publicUrl($o->marketplace_logo)] : null,
        ];
    }
}
