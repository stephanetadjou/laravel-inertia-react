<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX, bons plans du jour (26/11/2026) : offres limitées dans le temps
 * publiées par l'entreprise depuis Ma vitrine, affichées sur l'accueil de la
 * marketplace et sur sa fiche tant qu'elles sont valables.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_deals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('catalog_item_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 120);
            $table->string('description', 300)->nullable();
            $table->unsignedInteger('price')->nullable();
            $table->unsignedInteger('old_price')->nullable();
            $table->date('starts_on');
            $table->date('ends_on');
            $table->timestamps();
            $table->index(['starts_on', 'ends_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_deals');
    }
};
