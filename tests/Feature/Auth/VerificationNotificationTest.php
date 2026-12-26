<?php

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Mail\Transport\ResendTransport;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

test('sends verification notification', function () {
    Notification::fake();

    $user = User::factory()->unverified()->create();

    $this->actingAs($user)
        ->post(route('verification.send'))
        ->assertRedirect(route('home'));

    Notification::assertSentTo($user, VerifyEmail::class);
});

test('uses the Resend transport for the default mailer', function () {
    config([
        'mail.default' => 'resend',
        'services.resend.key' => 're_test_api_key',
    ]);

    expect(Mail::mailer()->getSymfonyTransport())
        ->toBeInstanceOf(ResendTransport::class);
});

test('does not send verification notification if email is verified', function () {
    Notification::fake();

    $user = User::factory()->create();
    $team = $user->personalTeam();

    $this->actingAs($user)
        ->post(route('verification.send'))
        ->assertRedirect("/{$team->slug}/dashboard");

    Notification::assertNothingSent();
});
