<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SendWhatsAppVerificationCodeRequest;
use App\Http\Requests\Auth\VerifyWhatsAppVerificationCodeRequest;
use App\Models\User;
use App\Services\Auth\WhatsAppVerificationService;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\VerifyEmailResponse;
use Symfony\Component\HttpFoundation\Response;

class WhatsAppVerificationController extends Controller
{
    public function send(
        SendWhatsAppVerificationCodeRequest $request,
        WhatsAppVerificationService $verificationService,
    ): RedirectResponse {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $verificationService->sendCode(
            $user,
            $request->string('phone_number')->toString(),
        );

        return back()->with('status', 'whatsapp-code-sent');
    }

    public function verify(
        VerifyWhatsAppVerificationCodeRequest $request,
        WhatsAppVerificationService $verificationService,
        VerifyEmailResponse $verifyEmailResponse,
    ): Response {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        if ($user->hasVerifiedEmail()) {
            return $verifyEmailResponse->toResponse($request);
        }

        if (! $verificationService->verifyCode($user, $request->string('code')->toString())) {
            throw ValidationException::withMessages([
                'code' => 'That code is incorrect or expired. Request a new WhatsApp code and try again.',
            ]);
        }

        if ($user->markEmailAsVerified()) {
            Event::dispatch(new Verified($user));
        }

        return $verifyEmailResponse->toResponse($request);
    }
}
