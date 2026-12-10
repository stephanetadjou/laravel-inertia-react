<?php

use App\Support\FahberUniverses;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Les 6 univers du 29/11 deviennent les 4 univers ConnectlyX : Éclat, Énergie, Vitalité, Image. */
return new class extends Migration
{
    public function up(): void
    {
        foreach (FahberUniverses::LEGACY as $old => $new) {
            DB::table('organizations')->where('marketplace_universe', $old)->update(['marketplace_universe' => $new]);
            DB::table('marketplace_requests')->where('category', $old)->update(['category' => $new]);
        }
    }

    public function down(): void {}
};
