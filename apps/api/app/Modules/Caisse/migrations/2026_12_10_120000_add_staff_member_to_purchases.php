<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Écran de caisse : chaque ligne (prestation, produit) est rattachée à l'employée qui l'a faite ;
// le ticket garde l'employée principale (première ligne).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('purchases', function (Blueprint $table) {
            $table->foreignId('staff_member_id')->nullable()->constrained('staff_members')->nullOnDelete();
        });
        Schema::table('purchase_items', function (Blueprint $table) {
            $table->foreignId('staff_member_id')->nullable()->constrained('staff_members')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('purchase_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('staff_member_id');
        });
        Schema::table('purchases', function (Blueprint $table) {
            $table->dropConstrainedForeignId('staff_member_id');
        });
    }
};
