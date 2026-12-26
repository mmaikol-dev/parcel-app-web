<?php

use App\Models\User;
use App\Services\Auth\WhatsAppVerificationService;
use Illuminate\Auth\Events\Verified;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

function configureWhatsAppVerification(): void
{
    config([
        'services.meta_graph_version' => 'v27.0',
        'services.whatsapp_verification.access_token' => 'test-access-token',
        'services.whatsapp_verification.phone_number_id' => 'test-phone-number-id',
        'services.whatsapp_verification.template_name' => 'verification_code',
        'services.whatsapp_verification.template_language' => 'en_US',
        'services.whatsapp_verification.expire_minutes' => 10,
        'services.whatsapp_verification.max_attempts' => 5,
    ]);
}

it('sends a WhatsApp authentication template and consumes a valid code once', function () {
    configureWhatsAppVerification();
    Http::preventStrayRequests();

    $code = '';
    Http::fake([
        'https://graph.facebook.com/v27.0/test-phone-number-id/messages' => function (Request $request) use (&$code) {
            $code = $request['template']['components'][0]['parameters'][0]['text'];

            return Http::response(['messages' => [['id' => 'wamid.test']]]);
        },
    ]);
    $user = User::factory()->unverified()->create();

    $service = app(WhatsAppVerificationService::class);
    $service->sendCode($user, '+254712345678');

    expect($code)->toMatch('/^[0-9]{6}$/')
        ->and($service->verifyCode($user, $code))->toBeTrue()
        ->and($service->verifyCode($user, $code))->toBeFalse();

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://graph.facebook.com/v27.0/test-phone-number-id/messages'
        && $request['messaging_product'] === 'whatsapp'
        && $request['to'] === '254712345678'
        && $request['template']['name'] === 'verification_code'
        && $request['template']['components'][1]['sub_type'] === 'url'
        && $request['template']['components'][1]['parameters'][0]['text'] === $code);
});

it('invalidates the WhatsApp code after too many incorrect attempts', function () {
    configureWhatsAppVerification();
    Http::preventStrayRequests();

    $code = '';
    Http::fake([
        'https://graph.facebook.com/v27.0/test-phone-number-id/messages' => function (Request $request) use (&$code) {
            $code = $request['template']['components'][0]['parameters'][0]['text'];

            return Http::response(['messages' => [['id' => 'wamid.test']]]);
        },
    ]);
    $user = User::factory()->unverified()->create();
    $service = app(WhatsAppVerificationService::class);
    $service->sendCode($user, '+254712345678');

    expect($code)->toMatch('/^[0-9]{6}$/');
    $incorrectCode = $code[0] === '0' ? '111111' : '000000';

    foreach (range(1, 5) as $attempt) {
        expect($service->verifyCode($user, $incorrectCode))->toBeFalse();
    }

    expect($service->verifyCode($user, $code))->toBeFalse();
});

it('does not cache a WhatsApp code when Meta rejects the request', function () {
    configureWhatsAppVerification();
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v27.0/test-phone-number-id/messages' => Http::response([
            'error' => ['code' => 132001],
        ], 400),
    ]);
    $user = User::factory()->unverified()->create();

    expect(fn () => app(WhatsAppVerificationService::class)->sendCode($user, '+254712345678'))
        ->toThrow(ValidationException::class);

    expect(app(WhatsAppVerificationService::class)->verifyCode($user, '123456'))->toBeFalse();
});

it('marks the signed-in account verified after a valid WhatsApp code', function () {
    configureWhatsAppVerification();
    Http::preventStrayRequests();

    $code = '';
    Http::fake([
        'https://graph.facebook.com/v27.0/test-phone-number-id/messages' => function (Request $request) use (&$code) {
            $code = $request['template']['components'][0]['parameters'][0]['text'];

            return Http::response(['messages' => [['id' => 'wamid.test']]]);
        },
    ]);
    $user = User::factory()->unverified()->create();
    $team = $user->currentTeam ?? $user->personalTeam();
    Event::fake([Verified::class]);

    $this->withoutMiddleware(PreventRequestForgery::class)
        ->actingAs($user)
        ->post(route('verification.whatsapp.send'), [
            'phone_number' => '+254712345678',
            'consent' => '1',
        ])
        ->assertRedirect();

    $this->withoutMiddleware(PreventRequestForgery::class)
        ->actingAs($user)
        ->post(route('verification.whatsapp.verify'), ['code' => $code])
        ->assertRedirect("/{$team->slug}/dashboard?verified=1");

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
    Event::assertDispatched(Verified::class);
});
