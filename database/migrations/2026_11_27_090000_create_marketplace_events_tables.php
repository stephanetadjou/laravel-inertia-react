<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * ConnectlyX, événements V1 (27/11/2026) : une entreprise publie un événement
 * (date, lieu, prix, places) depuis Ma page en ligne ; le public s'inscrit sur
 * la marketplace (nom + WhatsApp), l'entreprise suit ses inscrits.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('title', 120);
            $table->text('description')->nullable();
            $table->dateTime('starts_at');
            $table->string('venue', 160)->nullable();
            $table->string('city', 80)->nullable();
            $table->unsignedInteger('price')->nullable();
            $table->unsignedInteger('capacity')->nullable();
            $table->string('image_path')->nullable();
            $table->timestamps();
            $table->index('starts_at');
        });

        Schema::create('marketplace_event_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('marketplace_event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name', 120);
            $table->string('phone', 20);
            $table->unsignedSmallInteger('seats')->default(1);
            $table->timestamps();
            $table->unique(['marketplace_event_id', 'phone']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_event_registrations');
        Schema::dropIfExists('marketplace_events');
    }
};
