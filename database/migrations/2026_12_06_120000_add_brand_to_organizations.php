<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Marque de l'entreprise dans le logiciel : « belyah » (pros du bien-être venus de belyah.com)
 * ou « clientlyx ». Les entreprises déjà créées depuis la vitrine (signup_source = connectlyx)
 * passent en Belyah.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('brand', 16)->default('clientlyx');
        });
        DB::table('organizations')->whereIn('signup_source', ['connectlyx', 'belyah'])->update(['brand' => 'belyah']);
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn('brand');
        });
    }
};
