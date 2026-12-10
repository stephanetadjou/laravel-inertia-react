<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Nombre de vitrines qu'un compte Belyah (numéro WhatsApp) peut créer :
 * null = la limite par défaut (MarketplaceAccount::BUSINESS_LIMIT), sinon la valeur levée dans /admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('marketplace_accounts', function (Blueprint $table) {
            $table->unsignedSmallInteger('business_limit')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('marketplace_accounts', fn (Blueprint $table) => $table->dropColumn('business_limit'));
    }
};
