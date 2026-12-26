<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class WhatsAppVerificationService
{
    /**
     * Send a short-lived verification code through Meta's WhatsApp Cloud API.
     */
    public function sendCode(User $user, string $phoneNumber): void
    {
        $accessToken = (string) config('services.whatsapp_verification.access_token');
        $phoneNumberId = (string) config('services.whatsapp_verification.phone_number_id');
        $templateName = (string) config('services.whatsapp_verification.template_name');
        $templateLanguage = (string) config('services.whatsapp_verification.template_language');

        if ($accessToken === '' || $phoneNumberId === '' || $templateName === '') {
            throw ValidationException::withMessages([
                'phone_number' => 'WhatsApp verification is not configured. Please use email verification or contact support.',
            ]);
        }

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        try {
            $response = Http::withToken($accessToken)
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(8)
                ->post($this->messagesEndpoint($phoneNumberId), [
                    'messaging_product' => 'whatsapp',
                    'recipient_type' => 'individual',
                    'to' => preg_replace('/\D+/', '', $phoneNumber),
                    'type' => 'template',
                    'template' => [
                        'name' => $templateName,
                        'language' => ['code' => $templateLanguage],
                        'components' => [
                            [
                                'type' => 'body',
                                'parameters' => [['type' => 'text', 'text' => $code]],
                            ],
                            [
                                'type' => 'button',
                                'sub_type' => 'url',
                                'index' => '0',
                                'parameters' => [['type' => 'text', 'text' => $code]],
                            ],
                        ],
                    ],
                ]);
        } catch (ConnectionException $exception) {
            report($exception);

            throw ValidationException::withMessages([
                'phone_number' => 'WhatsApp could not send the code right now. Please try again shortly.',
            ]);
        }

        if (! $response->successful() || ! is_string($response->json('messages.0.id'))) {
            Log::warning('WhatsApp verification message was rejected.', [
                'status' => $response->status(),
                'provider_code' => $response->json('error.code'),
            ]);

            throw ValidationException::withMessages([
                'phone_number' => 'WhatsApp could not send the code. Check the number and try again.',
            ]);
        }

        $expiresAt = now()->addMinutes((int) config('services.whatsapp_verification.expire_minutes', 10));
        Cache::put($this->codeCacheKey($user), Hash::make($code), $expiresAt);
        Cache::forget($this->attemptCacheKey($user));
    }

    /**
     * Check a verification code and consume it after a successful match.
     */
    public function verifyCode(User $user, string $code): bool
    {
        $codeCacheKey = $this->codeCacheKey($user);
        $hashedCode = Cache::get($codeCacheKey);

        if (! is_string($hashedCode)) {
            return false;
        }

        if (Hash::check($code, $hashedCode)) {
            Cache::forget($codeCacheKey);
            Cache::forget($this->attemptCacheKey($user));

            return true;
        }

        $attemptCacheKey = $this->attemptCacheKey($user);
        $attempts = (int) Cache::get($attemptCacheKey, 0) + 1;
        $maximumAttempts = (int) config('services.whatsapp_verification.max_attempts', 5);

        if ($attempts >= $maximumAttempts) {
            Cache::forget($codeCacheKey);
            Cache::forget($attemptCacheKey);

            return false;
        }

        Cache::put(
            $attemptCacheKey,
            $attempts,
            now()->addMinutes((int) config('services.whatsapp_verification.expire_minutes', 10)),
        );

        return false;
    }

    private function codeCacheKey(User $user): string
    {
        return 'auth:whatsapp-verification:'.$user->getAuthIdentifier().':code';
    }

    private function attemptCacheKey(User $user): string
    {
        return 'auth:whatsapp-verification:'.$user->getAuthIdentifier().':attempts';
    }

    private function messagesEndpoint(string $phoneNumberId): string
    {
        $version = config('services.meta_graph_version', 'v27.0');

        return "https://graph.facebook.com/{$version}/{$phoneNumberId}/messages";
    }
}
