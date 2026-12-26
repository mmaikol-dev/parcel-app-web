import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCheck,
    CircleAlert,
    MessageCircle,
    MoreHorizontal,
    Package,
    Search,
    Send,
    Smartphone,
} from 'lucide-react';
import { Badge } from '@/components/badge';
import { PageHeader } from '@/components/page-header';
import messages from '@/routes/messages';

type Channel = 'sms' | 'whatsapp';

interface ConversationMessage {
    id: string;
    body: string;
    time: string;
    direction: 'incoming' | 'outgoing';
    status?: 'delivered' | 'read';
}

interface Conversation {
    id: string;
    name: string;
    phone: string;
    channel: Channel;
    trackingNumber: string;
    parcelStatus: string;
    lastMessage: string;
    time: string;
    unread: number;
    messages: ConversationMessage[];
}

const conversations: Conversation[] = [
    {
        id: 'msg-1',
        name: 'Amara Johnson',
        phone: '+1 (512) 555-0182',
        channel: 'whatsapp',
        trackingNumber: 'MP-26-K8F2Q9',
        parcelStatus: 'Out for delivery',
        lastMessage: 'Perfect, I’ll be home. Thank you!',
        time: '10:42 AM',
        unread: 2,
        messages: [
            {
                id: '1',
                body: 'Hi Amara, your parcel MP-26-K8F2Q9 is out for delivery today.',
                time: '10:18 AM',
                direction: 'outgoing',
                status: 'read',
            },
            {
                id: '2',
                body: 'Could you leave it with the front desk if I’m away?',
                time: '10:36 AM',
                direction: 'incoming',
            },
            {
                id: '3',
                body: 'Absolutely. I’ve added that note for your courier.',
                time: '10:39 AM',
                direction: 'outgoing',
                status: 'read',
            },
            {
                id: '4',
                body: 'Perfect, I’ll be home. Thank you!',
                time: '10:42 AM',
                direction: 'incoming',
            },
        ],
    },
    {
        id: 'msg-2',
        name: 'Marcus Lee',
        phone: '+1 (214) 555-0164',
        channel: 'sms',
        trackingNumber: 'MP-26-D4M7R2',
        parcelStatus: 'In transit',
        lastMessage: 'When should it arrive?',
        time: '9:16 AM',
        unread: 1,
        messages: [
            {
                id: '1',
                body: 'Your parcel MP-26-D4M7R2 is on its way to Dallas.',
                time: '8:52 AM',
                direction: 'outgoing',
                status: 'delivered',
            },
            {
                id: '2',
                body: 'When should it arrive?',
                time: '9:16 AM',
                direction: 'incoming',
            },
        ],
    },
    {
        id: 'msg-3',
        name: 'Nia Patel',
        phone: '+1 (206) 555-0141',
        channel: 'whatsapp',
        trackingNumber: 'MP-26-T2H5N8',
        parcelStatus: 'Delivered',
        lastMessage: 'Received it, all good.',
        time: 'Yesterday',
        unread: 0,
        messages: [
            {
                id: '1',
                body: 'Your parcel was delivered. Thanks for choosing Meridian.',
                time: 'Yesterday, 3:20 PM',
                direction: 'outgoing',
                status: 'read',
            },
            {
                id: '2',
                body: 'Received it, all good.',
                time: 'Yesterday, 3:34 PM',
                direction: 'incoming',
            },
        ],
    },
];

function ChannelMark({ channel }: { channel: Channel }) {
    const Icon = channel === 'sms' ? Smartphone : MessageCircle;

    return (
        <span
            className={`grid size-8 shrink-0 place-items-center rounded-xl ${channel === 'sms' ? 'bg-sky-500/10 text-sky-600' : 'bg-emerald-500/10 text-emerald-600'}`}
        >
            <Icon size={15} />
        </span>
    );
}

export default function MessagesIndex() {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const [selectedId, setSelectedId] = useState(conversations[0].id);
    const [filter, setFilter] = useState<'all' | Channel>('all');
    const [search, setSearch] = useState('');
    const [mobilePane, setMobilePane] = useState<'list' | 'chat'>('list');
    const selected =
        conversations.find((conversation) => conversation.id === selectedId) ??
        conversations[0];
    const visibleConversations = conversations.filter(
        (conversation) =>
            (filter === 'all' || conversation.channel === filter) &&
            `${conversation.name} ${conversation.phone} ${conversation.trackingNumber}`
                .toLowerCase()
                .includes(search.toLowerCase()),
    );
    const integrationHref =
        selected.channel === 'sms'
            ? messages.integrations.sms(slug)
            : messages.integrations.whatsapp(slug);

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-5">
                <PageHeader
                    title="Messages"
                    description="Keep parcel conversations and delivery updates in one place."
                    badge={<Badge tone="neutral">Preview workspace</Badge>}
                    actions={[
                        {
                            id: 'sms-setup',
                            label: 'Set up SMS',
                            icon: <Smartphone size={14} />,
                            onAction: () =>
                                router.visit(messages.integrations.sms(slug)),
                        },
                    ]}
                />

                <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-[12px]">
                    <CircleAlert
                        className="mt-0.5 shrink-0 text-amber-600"
                        size={16}
                    />
                    <p className="text-muted-foreground">
                        These sample conversations show the inbox layout.
                        Connect a messaging provider to load live threads and
                        send messages.
                    </p>
                </div>

                <section className="surface grid min-h-[640px] overflow-hidden lg:grid-cols-[340px_minmax(0,1fr)]">
                    <aside
                        className={`min-h-0 flex-col border-b border-border lg:flex lg:border-r lg:border-b-0 ${mobilePane === 'chat' ? 'hidden' : 'flex'}`}
                    >
                        <div className="space-y-3 border-b border-border p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="eyebrow">Inbox</div>
                                    <h2 className="mt-1 text-[16px] font-semibold">
                                        Conversations
                                    </h2>
                                </div>
                                <Badge tone="neutral">
                                    {visibleConversations.length.toString()}
                                </Badge>
                            </div>
                            <label className="flex h-9 items-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-muted-foreground">
                                <Search size={14} />
                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search messages"
                                    className="min-w-0 flex-1 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
                                />
                            </label>
                            <div className="flex gap-1 rounded-xl bg-muted/70 p-1">
                                {(['all', 'sms', 'whatsapp'] as const).map(
                                    (channel) => (
                                        <button
                                            key={channel}
                                            type="button"
                                            onClick={() => setFilter(channel)}
                                            className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${filter === channel ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            {channel === 'all'
                                                ? 'All'
                                                : channel === 'sms'
                                                  ? 'SMS'
                                                  : 'WhatsApp'}
                                        </button>
                                    ),
                                )}
                            </div>
                        </div>
                        <div className="flex-1 divide-y divide-border/70">
                            {visibleConversations.map((conversation) => (
                                <button
                                    key={conversation.id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedId(conversation.id);
                                        setMobilePane('chat');
                                    }}
                                    className={`flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/40 ${selectedId === conversation.id ? 'bg-accent/40' : ''}`}
                                >
                                    <ChannelMark
                                        channel={conversation.channel}
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate text-[12px] font-semibold">
                                                {conversation.name}
                                            </span>
                                            <span className="shrink-0 text-[10px] text-muted-foreground">
                                                {conversation.time}
                                            </span>
                                        </span>
                                        <span className="mt-1 block truncate text-[11px] text-muted-foreground">
                                            {conversation.lastMessage}
                                        </span>
                                        <span className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                            <Package size={11} />{' '}
                                            {conversation.trackingNumber}
                                        </span>
                                    </span>
                                    {conversation.unread > 0 && (
                                        <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                                            {conversation.unread}
                                        </span>
                                    )}
                                </button>
                            ))}
                            {visibleConversations.length === 0 && (
                                <div className="p-6 text-center text-[12px] text-muted-foreground">
                                    No conversations match this search.
                                </div>
                            )}
                        </div>
                        <div className="border-t border-border p-3 text-center text-[10px] text-muted-foreground">
                            Preview messages · not connected to a provider
                        </div>
                    </aside>

                    <div
                        className={`min-h-[560px] min-w-0 flex-col lg:flex ${mobilePane === 'list' ? 'hidden' : 'flex'}`}
                    >
                        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-5">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    aria-label="Back to conversations"
                                    onClick={() => setMobilePane('list')}
                                    className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
                                >
                                    <ArrowLeft size={17} />
                                </button>
                                <ChannelMark channel={selected.channel} />
                                <div className="min-w-0">
                                    <h2 className="truncate text-[13px] font-semibold">
                                        {selected.name}
                                    </h2>
                                    <p className="truncate text-[10px] text-muted-foreground">
                                        {selected.phone}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge tone="success">
                                    {selected.parcelStatus}
                                </Badge>
                                <button
                                    type="button"
                                    aria-label="Conversation options"
                                    className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                                >
                                    <MoreHorizontal size={17} />
                                </button>
                            </div>
                        </header>

                        <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/20 px-4 py-2.5 md:px-5">
                            <div className="min-w-0">
                                <div className="eyebrow">Linked parcel</div>
                                <div className="mt-1 truncate text-[11px] font-semibold">
                                    {selected.trackingNumber}
                                </div>
                            </div>
                            <Badge tone="neutral">
                                {selected.channel === 'sms'
                                    ? 'SMS'
                                    : 'WhatsApp'}
                            </Badge>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto bg-accent/10 px-4 py-5 md:px-6">
                            <div className="mx-auto mb-5 w-fit rounded-full border border-border bg-background/80 px-3 py-1 text-[9px] text-muted-foreground">
                                Today · sample thread
                            </div>
                            {selected.messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.direction === 'outgoing' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[70%] ${message.direction === 'outgoing' ? 'rounded-br-md bg-[#141B23] text-white' : 'rounded-bl-md border border-border bg-background'}`}
                                    >
                                        <p className="text-[12px] leading-relaxed whitespace-pre-wrap">
                                            {message.body}
                                        </p>
                                        <div
                                            className={`mt-1.5 flex items-center justify-end gap-1 text-[9px] ${message.direction === 'outgoing' ? 'text-white/50' : 'text-muted-foreground'}`}
                                        >
                                            {message.time}
                                            {message.status && (
                                                <CheckCheck
                                                    size={12}
                                                    className="text-[#C8F169]"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <form
                            onSubmit={(event) => event.preventDefault()}
                            className="border-t border-border bg-background/80 p-4 md:px-5"
                        >
                            <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 shadow-sm focus-within:border-primary/40">
                                <textarea
                                    aria-label="Message body"
                                    placeholder="Write a message…"
                                    rows={2}
                                    disabled
                                    className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-[12px] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                                />
                                <button
                                    type="submit"
                                    disabled
                                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-3 text-[11px] font-semibold text-primary-foreground opacity-50"
                                >
                                    <Send size={13} /> Send
                                </button>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                                <span>
                                    Live sending unlocks when this channel is
                                    connected.
                                </span>
                                <Link
                                    href={integrationHref}
                                    className="font-semibold text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                                >
                                    Set up{' '}
                                    {selected.channel === 'sms'
                                        ? 'SMS'
                                        : 'WhatsApp'}
                                </Link>
                            </div>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    );
}
