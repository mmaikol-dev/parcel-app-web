import { Form, usePage } from '@inertiajs/react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { FormField } from '@/components/form-field';
import { MessageIntegrationOverview } from '@/components/message-integration-overview';
import { StatusButton } from '@/components/status-button';
import messages from '@/routes/messages';

interface WhatsAppIntegrationProps {
    connection: {
        configured: boolean;
        businessAccountId: string | null;
        phoneNumberId: string | null;
        templateName: string | null;
        templateLanguage: string;
        configuredAt: string | null;
        canManage: boolean;
    };
}

export default function WhatsappIntegration({
    connection,
}: WhatsAppIntegrationProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    return (
        <MessageIntegrationOverview channel="whatsapp">
            <section className="surface p-5 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600">
                            <KeyRound size={16} />
                        </span>
                        <div>
                            <div className="eyebrow">
                                Meta Cloud API credentials
                            </div>
                            <h2 className="mt-1 text-[16px] font-semibold">
                                Configure WhatsApp Business
                            </h2>
                            <p className="mt-1 max-w-[650px] text-[11px] leading-relaxed text-muted-foreground">
                                Credentials are encrypted before they are
                                stored. Secret values are never sent back to
                                this page; enter secret values again when
                                updating the connection.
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
                        action={messages.integrations.whatsapp.update(slug)}
                        method="put"
                        className="mt-5 space-y-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <FormField
                                        name="business_account_id"
                                        label="WhatsApp Business Account ID"
                                        required
                                        defaultValue={
                                            connection.businessAccountId ?? ''
                                        }
                                        placeholder="e.g. 102938475610293"
                                        hint="The WABA ID from your Meta app’s WhatsApp setup."
                                        error={errors.business_account_id}
                                    />
                                    <FormField
                                        name="phone_number_id"
                                        label="Phone Number ID"
                                        required
                                        defaultValue={
                                            connection.phoneNumberId ?? ''
                                        }
                                        placeholder="e.g. 109283746501928"
                                        hint="Meta’s ID for the registered business phone number."
                                        error={errors.phone_number_id}
                                    />
                                    <FormField
                                        name="template_name"
                                        label="Approved parcel template name"
                                        required
                                        defaultValue={
                                            connection.templateName ?? ''
                                        }
                                        placeholder="parcel_created"
                                        hint="Use an approved Meta template with two body placeholders: recipient name, then tracking number."
                                        error={errors.template_name}
                                    />
                                    <FormField
                                        name="template_language"
                                        label="Template language code"
                                        required
                                        defaultValue={
                                            connection.templateLanguage
                                        }
                                        placeholder="en_US"
                                        hint="Must match the approved template language in Meta."
                                        error={errors.template_language}
                                    />
                                    <FormField
                                        name="access_token"
                                        label="System user access token"
                                        type="password"
                                        required
                                        placeholder={
                                            connection.configured
                                                ? 'Enter token to replace saved value'
                                                : 'Paste the Meta access token'
                                        }
                                        hint="Stored encrypted. The saved value cannot be viewed here."
                                        error={errors.access_token}
                                    />
                                    <FormField
                                        name="app_secret"
                                        label="Meta app secret"
                                        type="password"
                                        required
                                        placeholder={
                                            connection.configured
                                                ? 'Enter secret to replace saved value'
                                                : 'Paste the Meta app secret'
                                        }
                                        hint="Used later to validate signed webhook requests."
                                        error={errors.app_secret}
                                    />
                                    <FormField
                                        name="webhook_verify_token"
                                        label="Webhook verify token"
                                        type="password"
                                        required
                                        placeholder={
                                            connection.configured
                                                ? 'Enter token to replace saved value'
                                                : 'Create a private verification token'
                                        }
                                        hint="Choose a private token to use when verifying the Meta webhook."
                                        error={errors.webhook_verify_token}
                                        className="md:col-span-2"
                                    />
                                </div>

                                <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="max-w-[600px] text-[10px] leading-relaxed text-muted-foreground">
                                        Parcel creation sends this approved
                                        template to the sender and receiver.
                                        Phone numbers must use international
                                        format, including country code.
                                    </p>
                                    <StatusButton
                                        type="submit"
                                        disabled={processing}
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
