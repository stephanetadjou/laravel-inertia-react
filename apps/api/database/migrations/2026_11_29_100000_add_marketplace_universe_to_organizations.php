<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Univers ConnectlyX choisi à la création (App\Support\FahberUniverses), utile
 * quand le métier saisi n'est pas dans la liste (« Autre activité de bien-être »).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('marketplace_universe', 40)->nullable()->after('activity');
        });
    }

    public function down(): void
    {
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn('marketplace_universe'));
    }
};
