<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Catégories de la vitrine Belyah (pour qui, spécialités, à domicile) : filtres de l'annuaire. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', fn (Blueprint $table) => $table->json('marketplace_tags')->nullable()->after('marketplace_modes'));
    }

    public function down(): void
    {
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn('marketplace_tags'));
    }
};
