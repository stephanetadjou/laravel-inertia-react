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
        Route::get('/feed', [MarketplaceController::class, 'feed'])->name('api.marketplace.feed');
        Route::get('/options', [MarketplaceController::class, 'options'])->name('api.marketplace.options');
        Route::post('/businesses', [MarketplaceController::class, 'store'])->middleware('throttle:leads')->name('api.marketplace.store');
        Route::get('/businesses/{slug}', [MarketplaceController::class, 'show'])->name('api.marketplace.show');
        Route::post('/businesses/{slug}/contact', [MarketplaceController::class, 'contact'])->middleware('throttle:leads')->name('api.marketplace.contact');
    });
});
