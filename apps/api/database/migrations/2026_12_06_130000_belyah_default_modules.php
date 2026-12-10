<?php

use App\Models\Organization;
use Illuminate\Database\Migrations\Migration;

/** Pros Belyah déjà inscrits : les 10 entrées du menu actives (cf. Organization::applyBelyahDefaults). */
return new class extends Migration
{
    public function up(): void
    {
        Organization::where('brand', 'belyah')->each(fn (Organization $o) => $o->applyBelyahDefaults());
    }

    public function down(): void {}
};
