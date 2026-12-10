<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Adresse et quartier d'un établissement (vitrine Belyah, carte, filtre par quartier).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->string('address', 190)->nullable()->after('city');
            $table->string('district', 80)->nullable()->after('address');
        });
    }

    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropColumn(['address', 'district']);
        });
    }
};
