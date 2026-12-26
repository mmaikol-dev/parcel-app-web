<?php

use App\Enums\TeamRole;
use App\Models\TeamChannelIntegration;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

it('stores Meta WhatsApp credentials encrypted and never returns secrets to the page', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $credentials = [
        'business_account_id' => '102938475610293',
        'phone_number_id' => '109283746501928',
        'template_name' => 'parcel_created',
        'template_language' => 'en_US',
        'access_token' => 'meta-access-token-test-value',
        'app_secret' => 'meta-app-secret-test-value',
        'webhook_verify_token' => 'private-webhook-verification-token',
    ];

    $this->actingAs($user)
        ->put(route('messages.integrations.whatsapp.update', ['current_team' => $team->slug]), $credentials)
        ->assertRedirect(route('messages.integrations.whatsapp', ['current_team' => $team->slug]));

    $integration = TeamChannelIntegration::query()->where('team_id', $team->id)->sole();
    $storedCredentials = DB::table('team_channel_integrations')->where('team_id', $team->id)->value('credentials');

    expect($integration->provider)->toBe('meta_cloud_api')
        ->and($integration->credentials)->toBe($credentials)
        ->and($storedCredentials)->not->toContain($credentials['access_token'])
        ->and($storedCredentials)->not->toContain($credentials['app_secret'])
        ->and($storedCredentials)->not->toContain($credentials['webhook_verify_token']);

    $this->actingAs($user)
        ->get(route('messages.integrations.whatsapp', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('messages/integrations/whatsapp')
            ->where('connection.configured', true)
            ->where('connection.businessAccountId', $credentials['business_account_id'])
            ->where('connection.phoneNumberId', $credentials['phone_number_id'])
            ->where('connection.templateName', $credentials['template_name'])
            ->where('connection.templateLanguage', $credentials['template_language'])
            ->missing('connection.accessToken')
            ->missing('connection.appSecret')
            ->missing('connection.webhookVerifyToken'),
        );
});

it('forbids a regular team member from saving WhatsApp credentials', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $member = User::factory()->create();
    $team->members()->attach($member, ['role' => TeamRole::Member->value]);

    $this->actingAs($member)
        ->put(route('messages.integrations.whatsapp.update', ['current_team' => $team->slug]), [
            'business_account_id' => '102938475610293',
            'phone_number_id' => '109283746501928',
            'access_token' => 'meta-access-token-test-value',
            'app_secret' => 'meta-app-secret-test-value',
            'webhook_verify_token' => 'private-webhook-verification-token',
        ])
        ->assertForbidden();

    expect(TeamChannelIntegration::query()->where('team_id', $team->id)->exists())->toBeFalse();
});
