import { useState } from 'react';
import { Form, usePage } from '@inertiajs/react';
import { Send, ShieldCheck } from 'lucide-react';
import { FormField } from '@/components/form-field';
import { MessageIntegrationOverview } from '@/components/message-integration-overview';
import { StatusButton } from '@/components/status-button';
import messages from '@/routes/messages';

interface SmsIntegrationProps {
    connection: {
        configured: boolean;
        provider: string | null;
        accountSid: string | null;
        fromNumber: string | null;
        messagingServiceSid: string | null;
        username: string | null;
        senderId: string | null;
        environment: string | null;
        canManage: boolean;
    };
}

export default function SmsIntegration({ connection }: SmsIntegrationProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const [provider, setProvider] = useState(connection.provider ?? '');
    const isEditingSavedProvider =
        connection.configured && connection.provider === provider;

    return (
        <MessageIntegrationOverview
            channel="sms"
            provider={connection.provider}
        >
            <section className="surface p-5 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600">
                            <Send size={16} />
                        </span>
                        <div>
                            <div className="eyebrow">
                                SMS provider credentials
                            </div>
                            <h2 className="mt-1 text-[16px] font-semibold">
                                Configure SMS delivery
                            </h2>
                            <p className="mt-1 max-w-[650px] text-[11px] leading-relaxed text-muted-foreground">
                                Choose Twilio or Africa&apos;s Talking.
                                Credentials are encrypted before storage and
                                secret values are never sent back to this page.
                            </p>
                        </div>
                    </div>
                    {connection.configured && (
                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck size={12} /> Credentials saved · not
                            verified
                        </span>
                    )}
                </div>

                {connection.canManage ? (
                    <Form
                        action={messages.integrations.sms.update(slug)}
                        method="put"
                        className="mt-5 space-y-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        name="provider"
                                        label="SMS provider"
                                        required
                                        error={errors.provider}
                                        className="md:col-span-2"
                                    >
                                        <select
                                            id="provider"
                                            name="provider"
                                            value={provider}
                                            onChange={(event) =>
                                                setProvider(event.target.value)
                                            }
                                            className="flex h-9 w-full items-center rounded-lg border border-input bg-card px-3 text-[13px] text-foreground shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                                        >
                                            <option value="">
                                                Choose a provider
                                            </option>
                                            <option value="twilio">
                                                Twilio
                                            </option>
                                            <option value="africas_talking">
                                                Africa&apos;s Talking
                                            </option>
                                        </select>
                                    </FormField>

                                    {provider === 'twilio' && (
                                        <>
                                            <FormField
                                                name="account_sid"
                                                label="Account SID"
                                                required
                                                defaultValue={
                                                    connection.accountSid ?? ''
                                                }
                                                placeholder="AC…"
                                                error={errors.account_sid}
                                            />
                                            <FormField
                                                name="auth_token"
                                                label="Auth token"
                                                type="password"
                                                required
                                                placeholder={
                                                    isEditingSavedProvider
                                                        ? 'Enter token to replace saved value'
                                                        : 'Paste your Twilio auth token'
                                                }
                                                hint="Stored encrypted. The saved value cannot be viewed here."
                                                error={errors.auth_token}
                                            />
                                            <FormField
                                                name="from_number"
                                                label="From phone number"
                                                defaultValue={
                                                    connection.fromNumber ?? ''
                                                }
                                                placeholder="+254…"
                                                hint="Use this or a Messaging Service SID below."
                                                error={errors.from_number}
                                            />
                                            <FormField
                                                name="messaging_service_sid"
                                                label="Messaging Service SID"
                                                defaultValue={
                                                    connection.messagingServiceSid ??
                                                    ''
                                                }
                                                placeholder="MG… (optional)"
                                                hint="Use this or a From phone number above."
                                                error={
                                                    errors.messaging_service_sid
                                                }
                                            />
                                        </>
                                    )}

                                    {provider === 'africas_talking' && (
                                        <>
                                            <FormField
                                                name="username"
                                                label="Application username"
                                                required
                                                defaultValue={
                                                    connection.username ?? ''
                                                }
                                                placeholder="Your app username (or sandbox)"
                                                error={errors.username}
                                            />
                                            <FormField
                                                name="api_key"
                                                label="API key"
                                                type="password"
                                                required
                                                placeholder={
                                                    isEditingSavedProvider
                                                        ? 'Enter API key to replace saved value'
                                                        : 'Paste your Africa’s Talking API key'
                                                }
                                                hint="Stored encrypted. The saved value cannot be viewed here."
                                                error={errors.api_key}
                                            />
                                            <FormField
                                                name="sender_id"
                                                label="Sender ID or shortcode"
                                                defaultValue={
                                                    connection.senderId ?? ''
                                                }
                                                placeholder="Optional registered sender ID"
                                                hint="Leave blank to use the provider’s default sender."
                                                error={errors.sender_id}
                                            />
                                            <FormField
                                                name="environment"
                                                label="Environment"
                                                required
                                                error={errors.environment}
                                            >
                                                <select
                                                    id="environment"
                                                    name="environment"
                                                    defaultValue={
                                                        connection.environment ??
                                                        ''
                                                    }
                                                    className="flex h-9 w-full items-center rounded-lg border border-input bg-card px-3 text-[13px] text-foreground shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                                                >
                                                    <option value="">
                                                        Choose environment
                                                    </option>
                                                    <option value="sandbox">
                                                        Sandbox
                                                    </option>
                                                    <option value="production">
                                                        Production
                                                    </option>
                                                </select>
                                            </FormField>
                                        </>
                                    )}
                                </div>

                                <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="max-w-[600px] text-[10px] leading-relaxed text-muted-foreground">
                                        Parcel creation sends an SMS to both the
                                        sender and receiver using this provider.
                                        Enter phone numbers in international
                                        format, including country code.
                                    </p>
                                    <StatusButton
                                        type="submit"
                                        disabled={processing || provider === ''}
                                        status={processing ? 'pending' : 'idle'}
                                        labels={{
                                            idle: connection.configured
                                                ? 'Update credentials'
                                                : 'Save credentials',
                                            pending: 'Saving…',
                                            success: 'Saved',
                                        }}
                                        icon={<ShieldCheck size={14} />}
                                    />
                                </div>
                            </>
                        )}
                    </Form>
                ) : (
                    <div className="mt-5 rounded-xl border border-border bg-muted/30 p-4 text-[12px] text-muted-foreground">
                        An owner or admin can enter and update these
                        credentials.
                    </div>
                )}
            </section>
        </MessageIntegrationOverview>
    );
}
