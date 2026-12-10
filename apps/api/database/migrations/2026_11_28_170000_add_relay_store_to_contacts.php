<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Fahber : une discussion peut passer par le numéro WhatsApp de la vitrine
 * (assistant IA commun) au lieu de celui de l'entreprise.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contacts', function (Blueprint $table) {
            $table->foreignId('relay_store_id')->nullable()->after('store_id')->constrained('stores')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('contacts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('relay_store_id');
        });
    }
};
