<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX, vitrine complète (26/11/2026) : slogan, problème résolu, image
 * de profil de l'entreprise et photo de chaque prestation ou produit. Toutes
 * les entreprises apparaissent par défaut (elles peuvent se retirer).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('marketplace_slogan', 120)->nullable();
            $table->text('marketplace_problem')->nullable();
            $table->string('marketplace_logo')->nullable();
        });
        Schema::table('catalog_items', function (Blueprint $table) {
            $table->string('image_path')->nullable();
        });

        DB::table('organizations')->update(['marketplace_listed' => true]);
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn(['marketplace_slogan', 'marketplace_problem', 'marketplace_logo']);
        });
        Schema::table('catalog_items', function (Blueprint $table) {
            $table->dropColumn('image_path');
        });
    }
};
