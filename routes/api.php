<?php

use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\MarketplaceController;
use Illuminate\Support\Facades\Route;

/*
 * API publique lue par le site vitrine et, plus tard, la marketplace.
 * Préfixe « api » ajouté par bootstrap/app.php.
 */
Route::prefix('public/v1')->group(function () {
    Route::post('/leads', [LeadController::class, 'store'])->middleware('throttle:leads')->name('api.leads.store');

    // Fahber (connect.clientlyx.com) : annuaire des entreprises qui ont publié leur vitrine.
    Route::prefix('marketplace')->middleware('throttle:120,1')->group(function () {
        Route::get('/businesses', [MarketplaceController::class, 'index'])->name('api.marketplace.index');
        Route::post('/track', [MarketplaceController::class, 'track'])->middleware('throttle:60,1')->name('api.marketplace.track');
        Route::get('/events', [MarketplaceController::class, 'events'])->name('api.marketplace.events');
        Route::post('/events/{event}/register', [MarketplaceController::class, 'registerEvent'])->middleware('throttle:leads')->name('api.marketplace.events.register');
        Route::get('/deals', [MarketplaceController::class, 'deals'])->name('api.marketplace.deals');
        Route::post('/deals/{id}/hit', [MarketplaceController::class, 'dealHit'])->whereNumber('id')->middleware('throttle:120,1')->name('api.marketplace.deals.hit');
        Route::get('/feed', [MarketplaceController::class, 'feed'])->name('api.marketplace.feed');
        // Compte Fahber : connexion par code WhatsApp, entreprises du compte.
        Route::post('/auth/code', [MarketplaceController::class, 'sendCode'])->middleware('throttle:6,1')->name('api.marketplace.auth.code');
        Route::post('/auth/verify', [MarketplaceController::class, 'verifyCode'])->middleware('throttle:10,1')->name('api.marketplace.auth.verify');
        Route::get('/me', [MarketplaceController::class, 'me'])->name('api.marketplace.me');
        Route::post('/auth/logout', [MarketplaceController::class, 'logout'])->name('api.marketplace.auth.logout');
        Route::get('/me/appointments', [MarketplaceController::class, 'myAppointments'])->name('api.marketplace.me.appointments');
        Route::get('/me/conversations', [MarketplaceController::class, 'conversations'])->name('api.marketplace.me.conversations');
        Route::get('/requests', [MarketplaceController::class, 'requests'])->name('api.marketplace.requests');
        Route::post('/requests', [MarketplaceController::class, 'storeRequest'])->middleware('throttle:10,1')->name('api.marketplace.requests.store');
        Route::get('/requests/{id}', [MarketplaceController::class, 'requestDetail'])->whereNumber('id')->name('api.marketplace.requests.show');
        Route::post('/requests/{id}/reply', [MarketplaceController::class, 'replyRequest'])->whereNumber('id')->middleware('throttle:10,1')->name('api.marketplace.requests.reply');
        Route::get('/me/requests', [MarketplaceController::class, 'myRequests'])->name('api.marketplace.me.requests');
        Route::post('/me/businesses/{slug}/location', [MarketplaceController::class, 'locate'])->middleware('throttle:10,1')->name('api.marketplace.me.locate');
        Route::get('/businesses/{slug}/messages', [MarketplaceController::class, 'messages'])->name('api.marketplace.messages');
        Route::post('/businesses/{slug}/messages', [MarketplaceController::class, 'sendMessage'])->middleware('throttle:20,1')->name('api.marketplace.messages.send');
        Route::post('/appointments/{token}/cancel', [MarketplaceController::class, 'cancelAppointment'])->middleware('throttle:booking-submit')->name('api.marketplace.appointments.cancel');
        Route::get('/businesses/{slug}/slots', [MarketplaceController::class, 'slots'])->middleware('throttle:booking-slots')->name('api.marketplace.slots');
        Route::post('/businesses/{slug}/book', [MarketplaceController::class, 'book'])->middleware('throttle:booking-submit')->name('api.marketplace.book');
        Route::get('/options', [MarketplaceController::class, 'options'])->name('api.marketplace.options');
        Route::post('/businesses', [MarketplaceController::class, 'store'])->middleware('throttle:leads')->name('api.marketplace.store');
        Route::get('/businesses/{slug}', [MarketplaceController::class, 'show'])->name('api.marketplace.show');
        Route::post('/businesses/{slug}/contact', [MarketplaceController::class, 'contact'])->middleware('throttle:leads')->name('api.marketplace.contact');
    });
});
