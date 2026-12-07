<?php

use App\Models\Organization;
use App\Models\SubscriptionPayment;
use App\Models\User;
use App\Services\Billing;

function billingOwner(array $org = []): User
{
    $user = User::factory()->create();
    $user->organization->forceFill(['plan' => 'gratuit', 'status' => Organization::STATUS_ACTIVE, 'trial_ends_at' => null, ...$org])->save();

    return $user->fresh();
}

it('affiche Mon offre avec les prix au mois et à l’année', function () {
    $user = billingOwner();

    $this->actingAs($user)->get('/settings/offre')->assertOk()
        ->assertInertia(fn ($page) => $page->component('Settings/Offer')
            ->where('plans.1.month', 9900)->where('plans.1.year', 99000)
            ->where('plans.2.year', 249000)->where('canTrial', true));
});

it('démarre un essai de 14 jours avec un email, une seule fois', function () {
    $user = billingOwner();

    $this->actingAs($user)->post('/settings/offre/essai', ['email' => 'salon@example.com'])->assertRedirect();
    $org = $user->organization->fresh();
    expect($org->status)->toBe(Organization::STATUS_TRIAL)
        ->and((int) round(now()->diffInDays($org->trial_ends_at)))->toBe(14)
        ->and($user->fresh()->email)->toBe('salon@example.com');

    $org->forceFill(['trial_ends_at' => now()->subMinute()])->save();
    Billing::daily();
    expect($org->fresh()->status)->toBe(Organization::STATUS_ACTIVE)->and($org->fresh()->plan)->toBe('gratuit');

    $this->actingAs($user)->post('/settings/offre/essai', ['email' => 'salon@example.com'])->assertSessionHas('error');
});

it('crée une demande de paiement annuelle et l’active à la validation', function () {
    $user = billingOwner();
    $admin = $user;

    $this->actingAs($user)->post('/settings/offre/paiement', ['plan' => 'equipe', 'cycle' => 'year'])->assertRedirect();
    $payment = SubscriptionPayment::firstOrFail();
    expect($payment->amount)->toBe(249000)->and($payment->status)->toBe('pending')->and($payment->reference)->toBe($user->organization->client_code.'-1');

    Billing::validate($payment, $admin);
    $org = $user->organization->fresh();
    expect($org->plan)->toBe('equipe')->and($org->plan_ends_at->isSameDay(now()->addYear()))->toBeTrue();

    $org->forceFill(['plan_ends_at' => now()->subDay()])->save();
    Billing::daily();
    expect($org->fresh()->plan)->toBe('gratuit');
});
