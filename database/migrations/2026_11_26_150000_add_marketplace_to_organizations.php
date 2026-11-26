<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX (marketplace) : l'entreprise choisit d'y apparaître, avec une
 * présentation courte et son pays (les villes viennent des établissements).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->boolean('marketplace_listed')->default(false);
            $table->text('marketplace_description')->nullable();
            $table->string('country', 2)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn(['marketplace_listed', 'marketplace_description', 'country']);
        });
    }
};
