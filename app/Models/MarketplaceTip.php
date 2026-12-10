<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * Un conseil Belyah (cf. App\Support\BelyahTips) : auteur Belyah si
 * organization_id est vide, sinon un pro ; publié après relecture.
 */
class MarketplaceTip extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_PUBLISHED = 'published';

    public const STATUS_REJECTED = 'rejected';

    /** Conseils par mois sur la vitrine gratuite (illimité dès Solo). */
    public const FREE_MONTHLY_LIMIT = 2;

    protected $fillable = ['organization_id', 'slug', 'univers', 'trade', 'theme', 'title', 'summary', 'steps', 'image_url', 'reading_minutes', 'status', 'review_note', 'published_at'];

    protected function casts(): array
    {
        return ['steps' => 'array', 'published_at' => 'datetime'];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    /** Slug lisible et unique tiré du titre. */
    public static function uniqueSlug(string $title, ?int $ignore = null): string
    {
        $base = Str::limit(Str::slug($title), 100, '') ?: 'conseil';
        $slug = $base;
        for ($i = 2; static::where('slug', $slug)->when($ignore, fn ($q) => $q->where('id', '!=', $ignore))->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    /** Durée de lecture estimée (200 mots par minute). */
    public static function readingMinutes(string $summary, array $steps): int
    {
        $words = str_word_count(Str::ascii($summary.' '.collect($steps)->map(fn ($s) => ($s['title'] ?? '').' '.($s['text'] ?? ''))->implode(' ')));

        return max(1, min(15, (int) ceil($words / 200)));
    }
}
