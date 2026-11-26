<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX, statistiques (26/11/2026) : compteurs par jour, sans donnée
 * personnelle. organization_id null = visite de l'accueil. Types : visit,
 * view (fiche ouverte), whatsapp, booking (clic vers /rdv), contact.
 * Plus le consentement aux conseils ClientlyX donné en créant une annonce.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_stats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->nullable()->constrained()->cascadeOnDelete();
            $table->date('day');
            $table->string('type', 20);
            $table->unsignedInteger('count')->default(0);
            $table->unique(['organization_id', 'day', 'type']);
            $table->index(['day', 'type']);
        });

        Schema::table('organizations', function (Blueprint $table) {
            $table->timestamp('marketplace_tips_consent_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_stats');
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn('marketplace_tips_consent_at');
        });
    }
};
