<?php

use App\Models\Organization;
use Illuminate\Database\Migrations\Migration;

// Lancement Belyah : plus d'offre Gratuit. Les pros déjà inscrits (avec un accès) reçoivent leurs 7 jours d'essai.
return new class extends Migration
{
    public function up(): void
    {
        Organization::where('brand', 'belyah')->where('plan', 'gratuit')->where('status', Organization::STATUS_ACTIVE)
            ->whereHas('users')->each(fn (Organization $o) => $o->forceFill([
                'status' => Organization::STATUS_TRIAL,
                'trial_ends_at' => now()->addDays(Organization::TRIAL_DAYS),
                'trial_plan' => config('nentix.trial_pack', 'equipe'),
                'trial_reminder' => null,
            ])->saveQuietly());
    }

    public function down(): void {}
};
