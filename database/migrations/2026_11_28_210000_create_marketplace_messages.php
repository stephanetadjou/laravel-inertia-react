<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * Fahber : discussions dans l'app entre un compte et une entreprise.
 * L'assistant IA de l'entreprise répond (origin = assistant) ; une question
 * sans réponse passe à l'équipe (tâche, alerte WhatsApp au gérant).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketplace_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('marketplace_account_id')->constrained()->cascadeOnDelete();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('store_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('contact_id')->nullable()->constrained()->nullOnDelete();
            $table->string('direction', 3); // in (client) | out (entreprise)
            $table->string('origin', 12)->default('client'); // client | assistant | team
            $table->text('body');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['marketplace_account_id', 'organization_id', 'id'], 'mp_messages_thread');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketplace_messages');
    }
};
