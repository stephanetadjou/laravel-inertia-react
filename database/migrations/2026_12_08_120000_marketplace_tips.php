<?php

use App\Support\BelyahTips;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Conseils de Belyah : astuces classées par univers, métier et thème, écrites
 * par Belyah (organization_id null) ou par un pro (relues avant publication).
 * Chaque conseil mène aux pros du même métier.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_tips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('univers', 20);
            $table->string('trade', 40);
            $table->string('theme', 30);
            $table->string('title', 160);
            $table->string('summary', 400);
            $table->json('steps');
            $table->string('image_url')->nullable();
            $table->unsignedTinyInteger('reading_minutes')->default(2);
            $table->string('status', 12)->default('pending');
            $table->string('review_note')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->unsignedInteger('views')->default(0);
            $table->unsignedInteger('clicks')->default(0);
            $table->timestamps();
            $table->index(['status', 'univers']);
        });

        BelyahTips::sync();
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_tips');
    }
};
