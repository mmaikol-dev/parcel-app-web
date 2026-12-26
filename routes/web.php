<?php

use App\Http\Controllers\Auth\WhatsAppVerificationController;
use App\Http\Controllers\CourierController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DeliveryRouteController;
use App\Http\Controllers\MessageIntegrationController;
use App\Http\Controllers\ParcelController;
use App\Http\Controllers\ParcelEventController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Controllers\TrackingController;
use App\Http\Controllers\WelcomeController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

Route::get('/', WelcomeController::class)->name('home');

Route::middleware('auth')
    ->prefix('email/verify/whatsapp')
    ->name('verification.whatsapp.')
    ->group(function () {
        Route::post('send', [WhatsAppVerificationController::class, 'send'])
            ->middleware('throttle:whatsapp-verification-send')
            ->name('send');
        Route::post('confirm', [WhatsAppVerificationController::class, 'verify'])
            ->middleware('throttle:whatsapp-verification-check')
            ->name('verify');
    });

Route::prefix('track')
    ->name('tracking.')
    ->group(function () {
        Route::get('', [TrackingController::class, 'index'])->name('index');
        Route::get('lookup', [TrackingController::class, 'lookup'])->middleware('throttle:30,1')->name('lookup');
    });

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::prefix('messages')
            ->name('messages.')
            ->group(function () {
                Route::inertia('', 'messages/index')->name('index');
                Route::get('integrations/sms', [MessageIntegrationController::class, 'sms'])->name('integrations.sms');
                Route::put('integrations/sms', [MessageIntegrationController::class, 'updateSms'])->name('integrations.sms.update');
                Route::get('integrations/whatsapp', [MessageIntegrationController::class, 'whatsapp'])->name('integrations.whatsapp');
                Route::put('integrations/whatsapp', [MessageIntegrationController::class, 'updateWhatsApp'])->name('integrations.whatsapp.update');
            });

        Route::prefix('parcels')
            ->name('parcels.')
            ->group(function () {
                Route::get('', [ParcelController::class, 'index'])->name('index');
                Route::get('lookup', [ParcelController::class, 'lookup'])->name('lookup');
                Route::get('create', [ParcelController::class, 'create'])->name('create');
                Route::post('', [ParcelController::class, 'store'])->name('store');
                Route::get('{parcel}', [ParcelController::class, 'show'])->name('show');
                Route::get('{parcel}/label', [ParcelController::class, 'label'])->name('label');
                Route::post('{parcel}/events', [ParcelEventController::class, 'store'])->name('events.store');
                Route::patch('{parcel}/assign', [ParcelController::class, 'assign'])->name('assign');
                Route::post('{parcel}/cancel', [ParcelController::class, 'cancel'])->name('cancel');
            })->scopeBindings();

        Route::prefix('routes')
            ->name('routes.')
            ->group(function () {
                Route::get('', [DeliveryRouteController::class, 'index'])->name('index');
                Route::get('create', [DeliveryRouteController::class, 'create'])->name('create');
                Route::post('', [DeliveryRouteController::class, 'store'])->name('store');
                Route::get('{delivery_route}', [DeliveryRouteController::class, 'show'])->name('show');
                Route::post('{delivery_route}/dispatch', [DeliveryRouteController::class, 'dispatch'])->name('dispatch');
                Route::post('{delivery_route}/complete', [DeliveryRouteController::class, 'complete'])->name('complete');
            })->scopeBindings();

        Route::get('couriers', [CourierController::class, 'index'])->name('couriers.index');
    });

Route::middleware(['auth'])->group(function () {
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__.'/settings.php';
