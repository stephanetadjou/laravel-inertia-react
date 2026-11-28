<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/* Fahber : résultats de chaque bon plan dans le swiper (vu, passé, offre ouverte, gardé), sans donnée personnelle. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('marketplace_deals', function (Blueprint $table) {
            $table->unsignedInteger('views')->default(0);
            $table->unsignedInteger('skips')->default(0);
            $table->unsignedInteger('opens')->default(0);
            $table->unsignedInteger('saves')->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('marketplace_deals', function (Blueprint $table) {
            $table->dropColumn(['views', 'skips', 'opens', 'saves']);
        });
    }
};
