<?php

namespace App\Models;

use App\Services\CustomerLifecycle;
use Database\Factories\ContactFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Contact extends Model
{
    /** @use HasFactory<ContactFactory> */
    use HasFactory;

    protected $fillable = [
        'store_id',
        'customer_id',
        'is_vip',
        'vip_since',
        'name',
        'phone_e164',
        'consent_status',
        'consent_at',
        'consent_source',
        'welcome_message_sent_at',
        'birthdate',
        'gender',
        'custom_attributes',
        'last_inbound_at',
        'last_greeting_at',
        'assistant_state',
        'last_away_at',
        'bot_paused_until',
        'needs_attention',
        'assigned_user_id',
    ];

    protected function casts(): array
    {
        return [
            'birthdate' => 'date',
            'welcome_message_sent_at' => 'datetime',
            'consent_at' => 'datetime',
            'is_vip' => 'boolean',
            'vip_since' => 'datetime',
            'custom_attributes' => 'array',
            'last_inbound_at' => 'datetime',
            'last_greeting_at' => 'datetime',
            'assistant_state' => 'array',
            'last_away_at' => 'datetime',
            'bot_paused_until' => 'datetime',
            'needs_attention' => 'boolean',
        ];
    }

    /** Origines possibles du consentement (contacts.consent_source). */
    public const CONSENT_SOURCES = [
        'manuel' => 'Saisie manuelle',
        'import' => 'Import de fichier',
        'campagne_import' => 'Déclaré à l\'import d\'une campagne',
        'whatsapp_stop' => 'Réponse « Stop » sur WhatsApp',
        'historique' => 'Antérieur au suivi',
        'reservation_en_ligne' => 'Réservation en ligne',
    ];

    /**
     * Tout contact est rattaché à la fiche client unique de la personne
     * (cf. App\Services\CustomerLifecycle), quel que soit le chemin de
     * création : formulaire, import de contacts ou d'achats, campagne.
     */
    protected static function booted(): void
    {
        // Chaque changement de consentement est daté et sourcé ; l'appelant
        // peut fournir la date et l'origine (import), sinon « maintenant » et
        // « saisie manuelle ».
        static::saving(function (Contact $contact) {
            if (! $contact->isDirty('consent_status') || $contact->consent_status === 'unknown') {
                return;
            }

            if (! $contact->isDirty('consent_at')) {
                $contact->consent_at = now();
            }

            if (! $contact->isDirty('consent_source')) {
                $contact->consent_source = 'manuel';
            }
        });
        static::creating(function (Contact $contact) {
            if ($contact->customer_id === null) {
                app(CustomerLifecycle::class)->linkContact($contact);
            }
        });

        // Nouveau numéro : soit la personne change de numéro (la fiche et ses
        // autres contacts suivent), soit le numéro est celui d'une autre fiche
        // et le contact la rejoint. L'ancien numéro est toujours conservé.
        static::updating(function (Contact $contact) {
            if ($contact->isDirty('phone_e164') && $contact->customer) {
                app(CustomerLifecycle::class)->contactPhoneChanging($contact);
            }
        });

        static::updated(function (Contact $contact) {
            $lifecycle = app(CustomerLifecycle::class);

            if ($contact->wasChanged('customer_id')) {
                $lifecycle->contactMoved($contact->getOriginal('customer_id'), $contact->customer_id);
            }

            if ($contact->wasChanged(['name', 'gender', 'birthdate']) && $contact->customer_id) {
                $lifecycle->syncIdentity(Customer::findOrFail($contact->customer_id), $contact);
            }
        });

        // Consentement reporté sur la fiche (customer_consents).
        static::saved(function (Contact $contact) {
            if ($contact->wasRecentlyCreated || $contact->wasChanged(['consent_status', 'customer_id'])) {
                CustomerConsent::syncFromContact($contact);
            }
        });

        // Le consentement fait passer de Contact à Prospect.
        static::saved(function (Contact $contact) {
            if ($contact->wasRecentlyCreated || $contact->wasChanged('consent_status')) {
                app(CustomerLifecycle::class)->touch($contact->customer_id);
            }
        });

        // Une fiche sans plus aucun contact disparaît avec son dernier contact.
        static::deleted(function (Contact $contact) {
            if ($contact->customer_id === null) {
                return;
            }

            if (Contact::where('customer_id', $contact->customer_id)->exists()) {
                app(CustomerLifecycle::class)->touch($contact->customer_id);
            } else {
                Customer::whereKey($contact->customer_id)->delete();
            }
        });
    }

    public function outboundMessages(): HasMany
    {
        return $this->hasMany(WhatsAppOutboundMessage::class);
    }

    public function inboundMessages(): HasMany
    {
        return $this->hasMany(WhatsAppInboundMessage::class);
    }

    /** Utilisateur à qui la discussion WhatsApp est attribuée. */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_user_id');
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    /** Numéro Belyah qui porte la discussion (assistant IA de la vitrine), cf. FahberRelay. */
    public function relayStore(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'relay_store_id');
    }

    /** Établissement dont le numéro envoie les messages : le numéro Belyah s'il porte la discussion. */
    public function sendingStore(): Store
    {
        return $this->relay_store_id ? ($this->relayStore ?? $this->store) : $this->store;
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function purchases(): HasMany
    {
        return $this->hasMany(Purchase::class);
    }

    public function campaignMessages(): HasMany
    {
        return $this->hasMany(CampaignMessage::class);
    }

    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class);
    }

    /** Pause de l'assistant après une réponse écrite par l'équipe (heures). */
    public const HUMAN_PAUSE_HOURS = 2;

    /** Le pro vient d'écrire lui-même : l'assistant se tait 2 h (une pause plus longue, « Prendre la main », est gardée). */
    public function pauseBotForHuman(): void
    {
        $until = now()->addHours(self::HUMAN_PAUSE_HOURS);
        if ($this->bot_paused_until === null || $this->bot_paused_until->lt($until)) {
            $this->forceFill(['bot_paused_until' => $until])->saveQuietly();
        }
    }
}
