<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX, espace pub (26/11/2026) : une entreprise « À la une » (offre
 * payante) jusqu'à cette date : bannière sponsorisée en haut de l'accueil et
 * premières places de la liste. Réglée par la plateforme (connectlyx:a-la-une).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->date('marketplace_featured_until')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn('marketplace_featured_until');
        });
    }
};
