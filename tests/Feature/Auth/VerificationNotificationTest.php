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

test('verification notification uses the branded animated email template', function () {
    $user = User::factory()->unverified()->create(['name' => 'Maikol']);

    $mail = (new VerifyEmail)->toMail($user);
    $html = view($mail->view['html'], $mail->data())->render();
    $text = view($mail->view['text'], $mail->data())->render();

    expect($mail->subject)->toBe('Verify your email address')
        ->and($html)->toContain(config('app.name'))
        ->and($html)->toContain('Let’s verify your email.')
        ->and($html)->toContain('Verify email address')
        ->and($html)->toContain('@keyframes verify-glow')
        ->and($text)->toContain('Verify email address')
        ->and($text)->toContain('Hi Maikol,');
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
