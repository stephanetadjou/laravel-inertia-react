<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * ConnectlyX : un établissement ou un indépendant (coach, praticien sans
 * structure), et où l'indépendant suit ses clients (domicile, en ligne, sur place).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('marketplace_profile', 20)->nullable()->after('marketplace_universe');
            $table->json('marketplace_modes')->nullable()->after('marketplace_profile');
        });
    }

    public function down(): void
    {
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn(['marketplace_profile', 'marketplace_modes']));
    }
};
