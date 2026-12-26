<?php

namespace App\Services\Messaging;

use App\Models\Parcel;
use App\Models\ParcelMessage;
use App\Models\TeamChannelIntegration;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class ParcelCreationNotifier
{
    /**
     * Send creation notices to both parcel contacts through each configured channel.
     */
    public function send(Parcel $parcel): void
    {
        $parcel->loadMissing('team');
        $smsIntegration = $parcel->team->channelIntegrations()->where('channel', 'sms')->first();
        $whatsAppIntegration = $parcel->team->channelIntegrations()->where('channel', 'whatsapp')->first();

        $recipients = [
            [
                'type' => 'sender',
                'name' => $parcel->sender_name,
                'phone' => $parcel->sender_phone,
                'body' => "Hello {$parcel->sender_name}, parcel {$parcel->tracking_number} was booked with {$parcel->team->name}. We will send updates as it moves.",
            ],
            [
                'type' => 'recipient',
                'name' => $parcel->recipient_name,
                'phone' => $parcel->recipient_phone,
                'body' => "Hello {$parcel->recipient_name}, parcel {$parcel->tracking_number} is on its way to you from {$parcel->team->name}.",
            ],
        ];

        foreach ($recipients as $recipient) {
            $this->sendNotification($parcel, $recipient, 'sms', $smsIntegration);
            $this->sendNotification($parcel, $recipient, 'whatsapp', $whatsAppIntegration);
        }
    }

    /**
     * @param  array{type: string, name: string, phone: string, body: string}  $recipient
     */
    private function sendNotification(
        Parcel $parcel,
        array $recipient,
        string $channel,
        ?TeamChannelIntegration $integration,
    ): void {
        $message = ParcelMessage::query()->create([
            'team_id' => $parcel->team_id,
            'parcel_id' => $parcel->id,
            'recipient_type' => $recipient['type'],
            'recipient_name' => $recipient['name'],
            'recipient_phone' => $recipient['phone'],
            'channel' => $channel,
            'provider' => $integration?->provider,
            'status' => $integration === null ? 'not_configured' : 'pending',
            'body' => $recipient['body'],
            'error_message' => $integration === null ? ucfirst($channel).' provider is not configured for this team.' : null,
        ]);

        if ($integration === null) {
            return;
        }

        try {
            $providerMessageId = match ($channel) {
                'sms' => $this->sendSms($integration, $recipient['phone'], $recipient['body']),
                'whatsapp' => $this->sendWhatsApp($integration, $recipient['phone'], $recipient['name'], $parcel->tracking_number),
            };

            $message->update([
                'status' => 'sent',
                'provider_message_id' => $providerMessageId,
                'sent_at' => now(),
            ]);
        } catch (Throwable $exception) {
            $message->update([
                'status' => 'failed',
                'error_message' => Str::limit($exception->getMessage(), 500),
            ]);
        }
    }

    private function sendSms(TeamChannelIntegration $integration, string $to, string $body): string
    {
        $credentials = $integration->credentials ?? [];

        if ($integration->provider === 'twilio') {
            $accountSid = $credentials['account_sid'] ?? '';
            $parameters = [
                'To' => $this->normalizePhoneNumber($to),
                'Body' => $body,
            ];

            if (! empty($credentials['messaging_service_sid'])) {
                $parameters['MessagingServiceSid'] = $credentials['messaging_service_sid'];
            } elseif (! empty($credentials['from_number'])) {
                $parameters['From'] = $credentials['from_number'];
            } else {
                throw new RuntimeException('Twilio requires a from number or messaging service SID.');
            }

            $response = Http::asForm()
                ->withBasicAuth($accountSid, $credentials['auth_token'] ?? '')
                ->connectTimeout(3)
                ->timeout(8)
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$accountSid}/Messages.json", $parameters);

            return $this->providerMessageId($response, 'Twilio');
        }

        if ($integration->provider === 'africas_talking') {
            $environment = $credentials['environment'] ?? 'production';
            $endpoint = $environment === 'sandbox'
                ? 'https://api.sandbox.africastalking.com/version1/messaging'
                : 'https://api.africastalking.com/version1/messaging';
            $parameters = [
                'username' => $credentials['username'] ?? '',
                'to' => $this->normalizePhoneNumber($to),
                'message' => $body,
            ];

            if (! empty($credentials['sender_id'])) {
                $parameters['from'] = $credentials['sender_id'];
            }

            $response = Http::asForm()
                ->withHeaders(['apiKey' => $credentials['api_key'] ?? '', 'Accept' => 'application/json'])
                ->connectTimeout(3)
                ->timeout(8)
                ->post($endpoint, $parameters);

            if (! $response->successful()) {
                throw new RuntimeException($this->responseError($response, 'Africa\'s Talking rejected the SMS request.'));
            }

            $recipient = $response->json('SMSMessageData.Recipients.0');

            if (! is_array($recipient) || ! in_array($recipient['status'] ?? '', ['Success', 'Queued'], true)) {
                $status = is_array($recipient) ? ($recipient['status'] ?? 'Unknown provider response') : 'No recipient result returned';
                throw new RuntimeException('Africa\'s Talking: '.$status);
            }

            return (string) ($recipient['messageId'] ?? 'accepted');
        }

        throw new RuntimeException('Unsupported SMS provider.');
    }

    private function sendWhatsApp(
        TeamChannelIntegration $integration,
        string $to,
        string $name,
        string $trackingNumber,
    ): string {
        $credentials = $integration->credentials ?? [];
        $phoneNumberId = $credentials['phone_number_id'] ?? '';
        $templateName = $credentials['template_name'] ?? '';

        if ($phoneNumberId === '' || $templateName === '') {
            throw new RuntimeException('Configure a WhatsApp phone number ID and approved parcel template.');
        }

        $version = config('services.meta_graph_version', 'v27.0');
        $response = Http::withToken($credentials['access_token'] ?? '')
            ->acceptJson()
            ->connectTimeout(3)
            ->timeout(8)
            ->post("https://graph.facebook.com/{$version}/{$phoneNumberId}/messages", [
                'messaging_product' => 'whatsapp',
                'recipient_type' => 'individual',
                'to' => preg_replace('/\D+/', '', $to),
                'type' => 'template',
                'template' => [
                    'name' => $templateName,
                    'language' => ['code' => $credentials['template_language'] ?? 'en_US'],
                    'components' => [[
                        'type' => 'body',
                        'parameters' => [
                            ['type' => 'text', 'text' => $name],
                            ['type' => 'text', 'text' => $trackingNumber],
                        ],
                    ]],
                ],
            ]);

        return $this->providerMessageId($response, 'Meta WhatsApp');
    }

    private function providerMessageId(Response $response, string $provider): string
    {
        if (! $response->successful()) {
            throw new RuntimeException($this->responseError($response, $provider.' rejected the message.'));
        }

        $messageId = $response->json('sid') ?? $response->json('messages.0.id');

        if (! is_string($messageId) || $messageId === '') {
            throw new RuntimeException($provider.' did not return a message ID.');
        }

        return $messageId;
    }

    private function responseError(Response $response, string $fallback): string
    {
        $message = $response->json('message')
            ?? $response->json('error.message')
            ?? $fallback;

        return is_string($message) ? $message : $fallback;
    }

    private function normalizePhoneNumber(string $phone): string
    {
        return preg_replace('/[^\d+]/', '', $phone) ?? $phone;
    }
}
