<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Fahber : annonces des habitants (demande « je cherche… » ou proposition
 * « je propose… »), visibles 7 jours, et les réponses reçues. Les entreprises
 * qui correspondent sont comptées à la publication ; la liste complète se
 * débloque par paiement (marketplace_request_unlocks, rempli par le paiement).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('marketplace_account_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 10)->default('demande'); // demande | offre
            $table->string('category', 30);
            $table->string('title', 160);
            $table->text('body')->nullable();
            $table->string('city', 80);
            $table->string('district', 80)->nullable();
            $table->string('budget', 60)->nullable();
            $table->boolean('urgent')->default(false);
            $table->unsignedInteger('matches_count')->default(0);
            $table->string('status', 10)->default('open'); // open | closed
            $table->timestamp('expires_at');
            $table->timestamps();
            $table->index(['status', 'expires_at']);
        });

        Schema::create('marketplace_request_replies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('marketplace_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('marketplace_account_id')->constrained()->cascadeOnDelete();
            $table->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $table->text('body');
            $table->timestamps();
            $table->unique(['marketplace_request_id', 'marketplace_account_id'], 'mp_reply_once');
        });

        Schema::create('marketplace_request_unlocks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('marketplace_request_id')->constrained()->cascadeOnDelete();
            $table->string('plan', 20); // annonce (7 jours) | plus (abonnement)
            $table->unsignedInteger('amount');
            $table->string('payment_reference', 80)->nullable();
            $table->timestamp('expires_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_request_unlocks');
        Schema::dropIfExists('marketplace_request_replies');
        Schema::dropIfExists('marketplace_requests');
    }
};
