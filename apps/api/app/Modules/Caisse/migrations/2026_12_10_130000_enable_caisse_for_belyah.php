<?php

use App\Models\Organization;
use Illuminate\Database\Migrations\Migration;

// « Encaisser » fait partie du socle Belyah Pro : la caisse est activée pour les pros déjà inscrits.
return new class extends Migration
{
    public function up(): void
    {
        Organization::where('brand', 'belyah')->each(function (Organization $o) {
            if (! in_array('caisse', $o->enabledModules(), true)) {
                $o->setModules([...$o->enabledModules(), 'caisse']);
                $o->saveQuietly();
            }
        });
    }

    public function down(): void {}
};
