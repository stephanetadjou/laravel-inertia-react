<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Vitrines créées par Belyah à partir d'informations publiques (« à revendiquer ») :
 * le pro demande à en prendre le contrôle, l'équipe vérifie puis la lui confie.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            // null : vitrine gérée par son pro ; « unclaimed » : créée par Belyah, pas encore revendiquée.
            $table->string('claim_status', 20)->nullable()->after('marketplace_listed');
        });

        Schema::create('marketplace_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('phone', 30);
            $table->string('role', 30);
            $table->text('message')->nullable();
            $table->string('status', 20)->default('pending'); // pending | approved | rejected
            $table->timestamp('certified_at');
            $table->string('ip', 45)->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_claims');
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn('claim_status'));
    }
};
