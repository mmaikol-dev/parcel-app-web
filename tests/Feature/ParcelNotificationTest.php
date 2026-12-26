<?php

use App\Enums\ServiceLevel;
use App\Models\ParcelMessage;
use App\Models\TeamChannelIntegration;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

function notificationParcelPayload(): array
{
    return [
        'service_level' => ServiceLevel::Express->value,
        'description' => 'Documents',
        'weight_kg' => 2.5,
        'sender_name' => 'Sender Name',
        'sender_phone' => '+1 512 555 0100',
        'sender_address' => '100 Main St',
        'sender_city' => 'Austin',
        'recipient_name' => 'Recipient Name',
        'recipient_phone' => '+1 214 555 0200',
        'recipient_address' => '200 Elm St',
        'recipient_city' => 'Dallas',
    ];
}

it('sends parcel creation messages to both contacts through configured providers', function () {
    Http::preventStrayRequests();
    Http::fake([
        'api.twilio.com/*' => Http::response(['sid' => 'SM-notification-123'], 201),
        'graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.notification.123']]]),
    ]);

    $user = User::factory()->create();
    $team = $user->currentTeam;
    TeamChannelIntegration::factory()->for($team)->create([
        'channel' => 'sms',
        'provider' => 'twilio',
        'credentials' => [
            'account_sid' => 'AC123',
            'auth_token' => 'twilio-secret',
            'from_number' => '+254700000111',
        ],
    ]);
    TeamChannelIntegration::factory()->for($team)->create([
        'channel' => 'whatsapp',
        'provider' => 'meta_cloud_api',
        'credentials' => [
            'business_account_id' => '102938475610293',
            'phone_number_id' => '109283746501928',
            'access_token' => 'meta-secret',
            'app_secret' => 'app-secret',
            'webhook_verify_token' => 'verify-secret',
            'template_name' => 'parcel_created',
            'template_language' => 'en_US',
        ],
    ]);

    $this->actingAs($user)
        ->post(route('parcels.store', ['current_team' => $team->slug]), notificationParcelPayload())
        ->assertRedirect();

    $messages = ParcelMessage::query()->where('team_id', $team->id)->get();

    expect($messages)->toHaveCount(4)
        ->and($messages->where('status', 'sent'))->toHaveCount(4)
        ->and($messages->where('recipient_type', 'sender'))->toHaveCount(2)
        ->and($messages->where('recipient_type', 'recipient'))->toHaveCount(2);

    Http::assertSentCount(4);
    Http::assertSent(fn (Request $request) => str_contains($request->url(), 'graph.facebook.com')
        && $request['template']['name'] === 'parcel_created'
        && $request['template']['components'][0]['parameters'][0]['text'] === 'Sender Name');

    $parcel = $messages->firstOrFail()->parcel;
    config(['inertia.ssr.enabled' => false]);

    $this->get(route('parcels.show', ['current_team' => $team->slug, 'parcel' => $parcel->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('parcels/show')
            ->has('notifications', 4)
            ->where('notifications.0.status', 'sent'),
        );
});

it('records unconfigured channels without blocking parcel creation', function () {
    Http::preventStrayRequests();

    $user = User::factory()->create();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->post(route('parcels.store', ['current_team' => $team->slug]), notificationParcelPayload())
        ->assertRedirect();

    expect(ParcelMessage::query()->where('team_id', $team->id)->where('status', 'not_configured')->count())->toBe(4);
});

it('records provider failures while continuing the other creation messages', function () {
    Http::preventStrayRequests();
    Http::fake([
        'api.twilio.com/*' => Http::response(['message' => 'Authentication failed'], 401),
    ]);

    $user = User::factory()->create();
    $team = $user->currentTeam;
    TeamChannelIntegration::factory()->for($team)->create([
        'channel' => 'sms',
        'provider' => 'twilio',
        'credentials' => [
            'account_sid' => 'AC123',
            'auth_token' => 'invalid-token',
            'from_number' => '+254700000111',
        ],
    ]);

    $this->actingAs($user)
        ->post(route('parcels.store', ['current_team' => $team->slug]), notificationParcelPayload())
        ->assertRedirect();

    $messages = ParcelMessage::query()->where('team_id', $team->id)->get();

    expect($messages->where('status', 'failed'))->toHaveCount(2)
        ->and($messages->where('status', 'not_configured'))->toHaveCount(2)
        ->and($messages->where('error_message', 'Authentication failed'))->toHaveCount(2);
});
