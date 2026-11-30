<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Couleur de la vitrine ConnectlyX, choisie par l'entreprise (vide : couleur de son univers). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('marketplace_color', 7)->nullable()->after('marketplace_slogan');
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn('marketplace_color');
        });
    }
};
