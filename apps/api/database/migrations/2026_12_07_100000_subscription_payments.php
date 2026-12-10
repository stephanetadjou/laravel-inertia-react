<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Abonnement : paiements de l'offre (Mobile Money manuel, validé dans /admin), fin de la période
 * payée (organizations.plan_ends_at) et dernier rappel de fin d'essai envoyé (trial_reminder : 3, 1, 0).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->timestamp('plan_ends_at')->nullable();
            $table->unsignedTinyInteger('trial_reminder')->nullable();
        });

        Schema::create('subscription_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('plan', 20);
            $table->string('cycle', 10); // month | year
            $table->unsignedInteger('amount');
            $table->string('reference', 20)->unique();
            $table->string('method', 20)->nullable(); // airtel_money | moov_money
            $table->string('status', 12)->default('pending'); // pending | paid | cancelled
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('period_ends_at')->nullable();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['organization_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_payments');
        Schema::table('organizations', fn (Blueprint $table) => $table->dropColumn(['plan_ends_at', 'trial_reminder']));
    }
};
