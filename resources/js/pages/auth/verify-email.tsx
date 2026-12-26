// Components
import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import WhatsAppVerificationController from '@/actions/App/Http/Controllers/Auth/WhatsAppVerificationController';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

type Props = {
    status?: string;
    whatsappVerificationAvailable: boolean;
    whatsappCodeExpiresInMinutes: number;
};

export default function VerifyEmail({
    status,
    whatsappVerificationAvailable,
    whatsappCodeExpiresInMinutes,
}: Props) {
    return (
        <>
            <Head title="Verify your account" />

            {status === 'verification-link-sent' && (
                <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-center text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    A verification link has been sent to your email address.
                </div>
            )}

            {status === 'whatsapp-code-sent' && (
                <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-center text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Your WhatsApp code was sent. It expires in{' '}
                    {whatsappCodeExpiresInMinutes} minutes.
                </div>
            )}

            <div className="space-y-6">
                <Form {...send.form()} className="text-center">
                    {({ processing }) => (
                        <Button
                            disabled={processing}
                            variant="secondary"
                            className="w-full"
                        >
                            {processing && <Spinner />}
                            Resend verification email
                        </Button>
                    )}
                </Form>

                {whatsappVerificationAvailable ? (
                    <section className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-6 text-left sm:grid-cols-1">
                        <div className="col-span-2 text-center sm:col-span-1">
                            <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                                Or verify with WhatsApp
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                                We’ll send a one-time code to your WhatsApp
                                number. Your number is only used for this
                                verification.
                            </p>
                        </div>

                        <Form
                            {...WhatsAppVerificationController.send.form()}
                            className="min-w-0 space-y-3"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="whatsapp_phone_number">
                                            WhatsApp number
                                        </Label>
                                        <Input
                                            id="whatsapp_phone_number"
                                            type="tel"
                                            name="phone_number"
                                            autoComplete="tel"
                                            inputMode="tel"
                                            maxLength={16}
                                            placeholder="+254…"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Include your country code.
                                        </p>
                                        <InputError
                                            message={errors.phone_number}
                                        />
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <input
                                            id="whatsapp_consent"
                                            type="checkbox"
                                            name="consent"
                                            value="1"
                                            required
                                            className="mt-1 size-4 rounded border-input accent-[var(--signal)]"
                                        />
                                        <Label
                                            htmlFor="whatsapp_consent"
                                            className="text-xs leading-5 text-muted-foreground"
                                        >
                                            I agree to receive this one-time
                                            verification code on WhatsApp.
                                        </Label>
                                    </div>
                                    <InputError message={errors.consent} />

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        variant="secondary"
                                        className="w-full"
                                    >
                                        {processing && <Spinner />}
                                        Send WhatsApp code
                                    </Button>
                                </>
                            )}
                        </Form>

                        <Form
                            {...WhatsAppVerificationController.verify.form()}
                            className="min-w-0 space-y-3 border-l border-border pl-4 sm:border-t sm:border-l-0 sm:pt-5 sm:pl-0"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label htmlFor="whatsapp_verification_code">
                                            WhatsApp verification code
                                        </Label>
                                        <Input
                                            id="whatsapp_verification_code"
                                            type="text"
                                            name="code"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            pattern="[0-9]{6}"
                                            maxLength={6}
                                            placeholder="6-digit code"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Request a code above before entering
                                            it here.
                                        </p>
                                        <InputError message={errors.code} />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-[var(--ink)] text-background hover:bg-[var(--ink-soft)] dark:bg-[var(--signal)] dark:text-[var(--ink)] dark:hover:bg-[var(--signal)]"
                                    >
                                        {processing && <Spinner />}
                                        Verify account
                                    </Button>
                                </>
                            )}
                        </Form>
                    </section>
                ) : (
                    <p className="border-t border-border pt-5 text-center text-xs leading-5 text-muted-foreground">
                        WhatsApp verification is not configured yet. Please use
                        the email link above.
                    </p>
                )}

                <TextLink
                    href={logout()}
                    className="mx-auto block text-center text-sm"
                >
                    Log out
                </TextLink>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Email verification',
    description:
        'Verify your account with the link sent to your email or a WhatsApp code.',
};
