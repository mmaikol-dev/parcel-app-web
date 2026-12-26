import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CircleAlert,
    Globe2,
    LockKeyhole,
    MessageCircle,
    Radio,
    Smartphone,
    Webhook,
} from 'lucide-react';
import { Badge } from '@/components/badge';
import { PageHeader } from '@/components/page-header';
import { index as messagesIndex } from '@/routes/messages';

export type MessageChannel = 'sms' | 'whatsapp';

const channelDetails = {
    sms: {
        label: 'SMS',
        title: 'SMS integration',
        provider: null,
        description:
            'Connect a text messaging provider for parcel updates and customer support.',
        accent: 'text-sky-600 bg-sky-500/10',
        icon: Smartphone,
        providers: [
            {
                id: 'twilio',
                name: 'Twilio',
                description:
                    'Programmable SMS with delivery receipts and two-way messaging.',
            },
            {
                id: 'africas_talking',
                name: "Africa's Talking",
                description:
                    'SMS delivery with an application username, API key, and optional sender ID.',
            },
        ],
        checklist: [
            'Sender phone number',
            'Provider API credentials',
            'Delivery status callback URL',
        ],
    },
    whatsapp: {
        label: 'WhatsApp',
        title: 'WhatsApp integration',
        provider: 'Meta WhatsApp Cloud API',
        description:
            'Prepare a WhatsApp Business connection for parcel conversations and delivery notices.',
        accent: 'text-emerald-600 bg-emerald-500/10',
        icon: MessageCircle,
        providers: [
            {
                id: 'meta_cloud_api',
                name: 'Meta WhatsApp Cloud API',
                description:
                    'Use Meta’s official WhatsApp Business Platform Cloud API for templates and two-way conversations.',
            },
        ],
        checklist: [
            'Meta business portfolio and WhatsApp Business Account ID',
            'Registered business phone number and Phone Number ID',
            'Access token and webhook verification token',
        ],
    },
} satisfies Record<
    MessageChannel,
    {
        label: string;
        title: string;
        provider: string | null;
        description: string;
        accent: string;
        icon: typeof Smartphone;
        providers: { id: string; name: string; description: string }[];
        checklist: string[];
    }
>;

export function MessageIntegrationOverview({
    channel,
    children,
    provider,
}: {
    channel: MessageChannel;
    children?: ReactNode;
    provider?: string | null;
}) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const detail = channelDetails[channel];
    const ChannelIcon = detail.icon;
    const selectedProvider = provider ?? detail.provider;
    const selectedProviderLabel =
        selectedProvider === 'africas_talking'
            ? "Africa's Talking"
            : selectedProvider === 'twilio'
              ? 'Twilio'
              : selectedProvider;

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1120px] space-y-5">
                <PageHeader
                    title={detail.title}
                    description={detail.description}
                    badge={<Badge tone="warning">Not connected</Badge>}
                    actions={[
                        {
                            id: 'messages',
                            label: 'Open inbox',
                            icon: <ArrowLeft size={14} />,
                            onAction: () => router.visit(messagesIndex(slug)),
                        },
                    ]}
                />

                {children}

                <section className="relative overflow-hidden rounded-[22px] bg-[#141B23] p-6 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)] md:p-8">
                    <div className="pointer-events-none absolute -top-28 -right-16 size-72 rounded-full bg-[#C8F169]/15 blur-3xl" />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-4">
                            <span
                                className={`grid size-12 shrink-0 place-items-center rounded-2xl ${detail.accent}`}
                            >
                                <ChannelIcon size={22} />
                            </span>
                            <div>
                                <div className="text-[10px] font-semibold tracking-[0.16em] text-white/50 uppercase">
                                    Channel connection
                                </div>
                                <h2 className="mt-2 text-[25px] font-semibold tracking-[-0.04em]">
                                    {selectedProviderLabel
                                        ? `${selectedProviderLabel} is selected.`
                                        : `Your ${detail.label} channel is ready to configure.`}
                                </h2>
                                <p className="mt-2 max-w-[610px] text-[12px] leading-relaxed text-white/60">
                                    {selectedProviderLabel
                                        ? channel === 'whatsapp'
                                            ? 'This channel will use Meta’s official WhatsApp Cloud API. Its credentials, webhook setup, and live delivery handling can be configured next.'
                                            : `This channel will use ${selectedProviderLabel}. Its credentials and sender details can be configured below.`
                                        : 'The connection screen is in place. Choose Twilio or Africa’s Talking and enter its credentials below.'}
                                </p>
                            </div>
                        </div>
                        <Badge tone="neutral">
                            {selectedProvider
                                ? 'Provider selected'
                                : 'Provider not selected'}
                        </Badge>
                    </div>

                    <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
                        {[
                            {
                                icon: LockKeyhole,
                                label: 'Credentials stored securely',
                            },
                            {
                                icon: Webhook,
                                label: 'Inbound replies supported',
                            },
                            { icon: Radio, label: 'Delivery status tracking' },
                        ].map(({ icon: Icon, label }) => (
                            <div
                                key={label}
                                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-[11px] text-white/70"
                            >
                                <Icon size={14} className="text-[#C8F169]" />{' '}
                                {label}
                            </div>
                        ))}
                    </div>
                </section>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
                    <section className="surface p-5 md:p-6">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="eyebrow">
                                    {selectedProvider
                                        ? 'Selected provider'
                                        : 'Available providers'}
                                </div>
                                <h2 className="mt-1 text-[16px] font-semibold">
                                    {selectedProvider ??
                                        'Choose a provider later'}
                                </h2>
                                <p className="mt-1 text-[11px] text-muted-foreground">
                                    {selectedProvider
                                        ? 'Meta is selected. Live connection setup is the next step.'
                                        : 'No provider is active yet. These options are shown as a setup preview.'}
                                </p>
                            </div>
                            <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
                                <Globe2 size={16} />
                            </span>
                        </div>
                        <div className="mt-5 space-y-3">
                            {detail.providers.map((provider, index) => (
                                <div
                                    key={provider.name}
                                    className="flex flex-col gap-3 rounded-2xl border border-border bg-background/50 p-4 sm:flex-row sm:items-center"
                                >
                                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-[12px] font-bold text-foreground">
                                        {provider.name.slice(0, 1)}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-[12px] font-semibold">
                                                {provider.name}
                                            </h3>
                                            {provider.id ===
                                                selectedProvider && (
                                                <Badge tone="primary">
                                                    Selected
                                                </Badge>
                                            )}
                                            {!selectedProvider &&
                                                index === 0 && (
                                                    <Badge tone="primary">
                                                        Suggested
                                                    </Badge>
                                                )}
                                        </div>
                                        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                            {provider.description}
                                        </p>
                                    </div>
                                    <span className="shrink-0 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-medium text-muted-foreground">
                                        {provider.id === selectedProvider
                                            ? 'Connection setup next'
                                            : selectedProvider
                                              ? 'Not selected'
                                              : 'Available after provider selection'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="surface p-5 md:p-6">
                        <div className="eyebrow">Setup checklist</div>
                        <h2 className="mt-1 text-[16px] font-semibold">
                            What you’ll need
                        </h2>
                        <div className="mt-5 space-y-4">
                            {detail.checklist.map((item) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3 text-[11px] text-muted-foreground"
                                >
                                    <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border">
                                        <Check size={11} />
                                    </span>
                                    <span className="pt-0.5">{item}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6 flex gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-[10px] leading-relaxed text-muted-foreground">
                            <CircleAlert
                                className="mt-0.5 shrink-0 text-amber-600"
                                size={14}
                            />
                            <span>
                                {selectedProviderLabel
                                    ? `Live messaging is disabled until the ${selectedProviderLabel} connection is configured and tested.`
                                    : 'Live messaging is disabled until a provider is selected and its connection is configured.'}
                            </span>
                        </div>
                        <Link
                            href={messagesIndex(slug)}
                            className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-foreground hover:text-primary"
                        >
                            Back to messages <ArrowRight size={13} />
                        </Link>
                    </section>
                </div>
            </div>
        </div>
    );
}
