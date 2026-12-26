<?php

use App\Enums\TeamRole;
use App\Models\TeamChannelIntegration;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

it('stores Twilio credentials encrypted without returning secrets to the page', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $credentials = [
        'provider' => 'twilio',
        'account_sid' => 'twilio-test-account-sid',
        'auth_token' => 'twilio-auth-token-test-value',
        'from_number' => '+254700000111',
        'messaging_service_sid' => '',
    ];

    $this->actingAs($user)
        ->put(route('messages.integrations.sms.update', ['current_team' => $team->slug]), $credentials)
        ->assertRedirect(route('messages.integrations.sms', ['current_team' => $team->slug]));

    $integration = TeamChannelIntegration::query()->where('team_id', $team->id)->sole();
    $storedCredentials = DB::table('team_channel_integrations')->where('team_id', $team->id)->value('credentials');

    expect($integration->provider)->toBe('twilio')
        ->and($integration->credentials['auth_token'])->toBe($credentials['auth_token'])
        ->and($storedCredentials)->not->toContain($credentials['auth_token']);

    $this->actingAs($user)
        ->get(route('messages.integrations.sms', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('messages/integrations/sms')
            ->where('connection.provider', 'twilio')
            ->where('connection.accountSid', $credentials['account_sid'])
            ->where('connection.fromNumber', $credentials['from_number'])
            ->missing('connection.authToken'),
        );
});

it('stores Africa’s Talking account credentials encrypted', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $credentials = [
        'provider' => 'africas_talking',
        'username' => 'meridian-dispatch',
        'api_key' => 'africas-talking-api-key-test-value',
        'sender_id' => 'MERIDIAN',
        'environment' => 'sandbox',
    ];

    $this->actingAs($user)
        ->put(route('messages.integrations.sms.update', ['current_team' => $team->slug]), $credentials)
        ->assertRedirect();

    $integration = TeamChannelIntegration::query()->where('team_id', $team->id)->sole();
    $storedCredentials = DB::table('team_channel_integrations')->where('team_id', $team->id)->value('credentials');

    expect($integration->provider)->toBe('africas_talking')
        ->and($integration->credentials['username'])->toBe($credentials['username'])
        ->and($integration->credentials['environment'])->toBe('sandbox')
        ->and($storedCredentials)->not->toContain($credentials['api_key']);
});

it('forbids a regular team member from saving SMS credentials', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $member = User::factory()->create();
    $team->members()->attach($member, ['role' => TeamRole::Member->value]);

    $this->actingAs($member)
        ->put(route('messages.integrations.sms.update', ['current_team' => $team->slug]), [
            'provider' => 'twilio',
            'account_sid' => 'twilio-test-account-sid',
            'auth_token' => 'twilio-auth-token-test-value',
            'from_number' => '+254700000111',
        ])
        ->assertForbidden();

    expect(TeamChannelIntegration::query()->where('team_id', $team->id)->exists())->toBeFalse();
});
