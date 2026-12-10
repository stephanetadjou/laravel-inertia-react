<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Compteur commun des messages WhatsApp automatiques (rappels, relances, robot, bienvenue). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ai_usages', function (Blueprint $table) {
            $table->unsignedInteger('auto_messages')->default(0)->after('questions');
        });
    }

    public function down(): void
    {
        Schema::table('ai_usages', function (Blueprint $table) {
            $table->dropColumn('auto_messages');
        });
    }
};
