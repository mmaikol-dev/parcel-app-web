<?php

namespace App\Http\Controllers;

use App\Enums\TeamRole;
use App\Http\Requests\Settings\SaveSmsIntegrationRequest;
use App\Http\Requests\Settings\SaveWhatsAppIntegrationRequest;
use App\Models\Team;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MessageIntegrationController extends Controller
{
    /**
     * Show SMS provider settings for the current team.
     */
    public function sms(Team $currentTeam): Response
    {
        $integration = $currentTeam->channelIntegrations()
            ->where('channel', 'sms')
            ->first();
        $credentials = $integration?->credentials ?? [];

        return Inertia::render('messages/integrations/sms', [
            'connection' => [
                'configured' => $integration !== null,
                'provider' => $integration?->provider,
                'accountSid' => $credentials['account_sid'] ?? null,
                'fromNumber' => $credentials['from_number'] ?? null,
                'messagingServiceSid' => $credentials['messaging_service_sid'] ?? null,
                'username' => $credentials['username'] ?? null,
                'senderId' => $credentials['sender_id'] ?? null,
                'environment' => $credentials['environment'] ?? null,
                'configuredAt' => $integration?->configured_at?->toISOString(),
                'canManage' => $this->canManage($currentTeam),
            ],
        ]);
    }

    /**
     * Save encrypted SMS provider credentials for the current team.
     */
    public function updateSms(SaveSmsIntegrationRequest $request, Team $currentTeam): RedirectResponse
    {
        $data = $request->validated();
        $provider = $data['provider'];
        unset($data['provider']);

        $currentTeam->channelIntegrations()->updateOrCreate(
            ['channel' => 'sms'],
            [
                'provider' => $provider,
                'credentials' => $data,
                'configured_at' => now(),
            ],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'SMS provider credentials saved securely.',
        ]);

        return to_route('messages.integrations.sms', ['current_team' => $currentTeam->slug]);
    }

    /**
     * Show Meta WhatsApp Cloud API settings for the current team.
     */
    public function whatsapp(Team $currentTeam): Response
    {
        $integration = $currentTeam->channelIntegrations()
            ->where('channel', 'whatsapp')
            ->where('provider', 'meta_cloud_api')
            ->first();
        $credentials = $integration?->credentials ?? [];

        return Inertia::render('messages/integrations/whatsapp', [
            'connection' => [
                'configured' => $integration !== null,
                'businessAccountId' => $credentials['business_account_id'] ?? null,
                'phoneNumberId' => $credentials['phone_number_id'] ?? null,
                'templateName' => $credentials['template_name'] ?? null,
                'templateLanguage' => $credentials['template_language'] ?? 'en_US',
                'configuredAt' => $integration?->configured_at?->toISOString(),
                'canManage' => $this->canManage($currentTeam),
            ],
        ]);
    }

    /**
     * Save encrypted Meta WhatsApp Cloud API credentials for the current team.
     */
    public function updateWhatsApp(
        SaveWhatsAppIntegrationRequest $request,
        Team $currentTeam,
    ): RedirectResponse {
        $currentTeam->channelIntegrations()->updateOrCreate(
            ['channel' => 'whatsapp'],
            [
                'provider' => 'meta_cloud_api',
                'credentials' => $request->validated(),
                'configured_at' => now(),
            ],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Meta WhatsApp Cloud API credentials saved securely.',
        ]);

        return to_route('messages.integrations.whatsapp', ['current_team' => $currentTeam->slug]);
    }

    /**
     * Determine whether the current user may manage channel credentials.
     */
    protected function canManage(Team $currentTeam): bool
    {
        return request()->user()?->teamRole($currentTeam)?->isAtLeast(TeamRole::Admin) === true;
    }
}
