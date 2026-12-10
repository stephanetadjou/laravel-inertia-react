<?php

use App\Http\Controllers\Api\FahberManageController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\MarketplaceController;
use App\Http\Controllers\Api\TipController;
use Illuminate\Support\Facades\Route;

/*
 * API publique lue par le site vitrine et, plus tard, la marketplace.
 * Préfixe « api » ajouté par bootstrap/app.php.
 */
Route::prefix('public/v1')->group(function () {
    Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:leads')->name('api.leads.store');

    // ConnectlyX (connect.clientlyx.com) : annuaire des entreprises qui ont publié leur vitrine.
    // Chaque quota a son propre compteur (3e paramètre) : sinon toutes les routes
    // du groupe partagent celui de l'adresse IP et la connexion se bloque vite.
    Route::prefix('marketplace')->middleware('throttle:120,1,fx-api')->group(function () {
        Route::get('/businesses', [MarketplaceController::class, 'index'])->name('api.marketplace.index');
        Route::get('/seo', [MarketplaceController::class, 'seo'])->name('api.marketplace.seo');
        Route::get('/stats', [MarketplaceController::class, 'stats'])->name('api.marketplace.stats');
        Route::post('/track', [MarketplaceController::class, 'track'])->middleware('throttle:60,1,fx-track')->name('api.marketplace.track');
        Route::get('/events', [MarketplaceController::class, 'events'])->name('api.marketplace.events');
        Route::post('/events/{event}/register', [MarketplaceController::class, 'registerEvent'])->middleware('throttle:leads')->name('api.marketplace.events.register');
        Route::get('/deals', [MarketplaceController::class, 'deals'])->name('api.marketplace.deals');
        Route::post('/deals/{id}/hit', [MarketplaceController::class, 'dealHit'])->whereNumber('id')->middleware('throttle:120,1,fx-deal')->name('api.marketplace.deals.hit');
        Route::get('/feed', [MarketplaceController::class, 'feed'])->name('api.marketplace.feed');
        Route::get('/tips', [TipController::class, 'index'])->name('api.marketplace.tips');
        Route::post('/tips/{slug}/hit', [TipController::class, 'hit'])->middleware('throttle:60,1,fx-tip')->name('api.marketplace.tips.hit');
        Route::get('/ask', [MarketplaceController::class, 'ask'])->middleware('throttle:30,1,fx-ask')->name('api.marketplace.ask');
        // Compte ConnectlyX : connexion par code WhatsApp, entreprises du compte.
        Route::post('/auth/code', [MarketplaceController::class, 'sendCode'])->middleware('throttle:6,1,fx-code')->name('api.marketplace.auth.code');
        Route::post('/auth/verify', [MarketplaceController::class, 'verifyCode'])->middleware('throttle:10,1,fx-verify')->name('api.marketplace.auth.verify');
        Route::get('/me', [MarketplaceController::class, 'me'])->name('api.marketplace.me');
        Route::post('/auth/logout', [MarketplaceController::class, 'logout'])->name('api.marketplace.auth.logout');
        Route::get('/me/appointments', [MarketplaceController::class, 'myAppointments'])->name('api.marketplace.me.appointments');
        Route::get('/me/conversations', [MarketplaceController::class, 'conversations'])->name('api.marketplace.me.conversations');
        Route::get('/requests', [MarketplaceController::class, 'requests'])->name('api.marketplace.requests');
        Route::post('/requests', [MarketplaceController::class, 'storeRequest'])->middleware('throttle:10,1,fx-req')->name('api.marketplace.requests.store');
        Route::get('/requests/{id}', [MarketplaceController::class, 'requestDetail'])->whereNumber('id')->name('api.marketplace.requests.show');
        Route::post('/requests/{id}/reply', [MarketplaceController::class, 'replyRequest'])->whereNumber('id')->middleware('throttle:10,1,fx-reply')->name('api.marketplace.requests.reply');
        Route::get('/me/requests', [MarketplaceController::class, 'myRequests'])->name('api.marketplace.me.requests');
        Route::post('/me/businesses/{slug}/location', [MarketplaceController::class, 'locate'])->middleware('throttle:10,1,fx-locate')->name('api.marketplace.me.locate');
        // Espace « Gérer » : le gérant règle sa vitrine depuis l’app.
        Route::prefix('/me/businesses/{slug}/manage')->middleware('throttle:60,1,fx-manage')->group(function () {
            Route::get('/', [FahberManageController::class, 'show'])->name('api.marketplace.manage');
            Route::get('/tips', [TipController::class, 'mine'])->name('api.marketplace.manage.tips');
            Route::post('/tips', [TipController::class, 'save'])->middleware('throttle:20,1,fx-tip-save')->name('api.marketplace.manage.tips.save');
            Route::delete('/tips/{id}', [TipController::class, 'destroy'])->whereNumber('id')->name('api.marketplace.manage.tips.delete');
            Route::post('/bridge', [FahberManageController::class, 'bridge'])->middleware('throttle:10,1,fx-bridge')->name('api.marketplace.manage.bridge');
            Route::post('/profile', [FahberManageController::class, 'profile'])->name('api.marketplace.manage.profile');
            Route::post('/items', [FahberManageController::class, 'item'])->name('api.marketplace.manage.item');
            Route::post('/hours', [FahberManageController::class, 'hours'])->name('api.marketplace.manage.hours');
            Route::post('/tags', [FahberManageController::class, 'tags'])->name('api.marketplace.manage.tags');
            Route::post('/trainings', [FahberManageController::class, 'trainings'])->name('api.marketplace.manage.trainings');
            Route::post('/deals', [FahberManageController::class, 'deal'])->name('api.marketplace.manage.deal');
            Route::get('/quiet', [FahberManageController::class, 'quiet'])->name('api.marketplace.manage.quiet');
            Route::post('/plans', [FahberManageController::class, 'plan'])->name('api.marketplace.manage.plan');
            Route::delete('/plans/{id}', [FahberManageController::class, 'deletePlan'])->whereNumber('id')->name('api.marketplace.manage.plan.delete');
            Route::delete('/deals/{id}', [FahberManageController::class, 'deleteDeal'])->whereNumber('id')->name('api.marketplace.manage.deal.delete');
            Route::post('/appointments/{id}', [FahberManageController::class, 'appointment'])->whereNumber('id')->name('api.marketplace.manage.appointment');
            Route::get('/conversations/{accountId}', [FahberManageController::class, 'conversation'])->whereNumber('accountId')->name('api.marketplace.manage.conversation');
            Route::post('/conversations/{accountId}', [FahberManageController::class, 'reply'])->whereNumber('accountId')->name('api.marketplace.manage.reply');
        });
        Route::get('/businesses/{slug}/messages', [MarketplaceController::class, 'messages'])->name('api.marketplace.messages');
        Route::post('/businesses/{slug}/plans/{plan}/request', [MarketplaceController::class, 'requestPlan'])->whereNumber('plan')->middleware('throttle:10,1,fx-plan')->name('api.marketplace.plans.request');
        Route::post('/businesses/{slug}/messages', [MarketplaceController::class, 'sendMessage'])->middleware('throttle:20,1,fx-msg')->name('api.marketplace.messages.send');
        Route::post('/appointments/{token}/cancel', [MarketplaceController::class, 'cancelAppointment'])->middleware('throttle:booking-submit')->name('api.marketplace.appointments.cancel');
        Route::get('/businesses/{slug}/slots', [MarketplaceController::class, 'slots'])->middleware('throttle:booking-slots')->name('api.marketplace.slots');
        Route::post('/businesses/{slug}/book', [MarketplaceController::class, 'book'])->middleware('throttle:booking-submit')->name('api.marketplace.book');
        Route::get('/options', [MarketplaceController::class, 'options'])->name('api.marketplace.options');
        Route::post('/businesses', [MarketplaceController::class, 'store'])->middleware('throttle:leads')->name('api.marketplace.store');
        Route::get('/businesses/{slug}', [MarketplaceController::class, 'show'])->name('api.marketplace.show');
        Route::post('/businesses/{slug}/contact', [MarketplaceController::class, 'contact'])->middleware('throttle:leads')->name('api.marketplace.contact');
        Route::post('/businesses/{slug}/claim', [MarketplaceController::class, 'claim'])->middleware('throttle:leads')->name('api.marketplace.claim');
    });
});
