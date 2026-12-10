<?php

use App\Models\Organization;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Accès au logiciel par e-mail ou numéro (users.phone) et code client fixe
 * de l'entreprise, à indiquer dans le motif des paiements Mobile Money.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->unique()->after('email');
        });
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('client_code', 12)->nullable()->unique();
        });

        foreach (DB::table('organizations')->whereNull('client_code')->orderBy('id')->pluck('id') as $id) {
            DB::table('organizations')->where('id', $id)->update(['client_code' => Organization::newClientCode()]);
        }
    }

    public function down(): void
    {
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn('client_code'));
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('phone'));
    }
};
