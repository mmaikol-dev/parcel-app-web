import { Form, Head, Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Check,
    ChevronLeft,
    ChevronRight,
    CircleCheck,
    Clock3,
    MessageSquareText,
    Moon,
    Package,
    Pause,
    Play,
    Radio,
    ScanLine,
    ShieldCheck,
    Sun,
    Truck,
    Users,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnnouncementPill } from '@/components/announcement-pill';
import AppLogoIcon from '@/components/app-logo-icon';
import { PwaInstallPrompt } from '@/components/pwa-install-prompt';
import { FaqAccordion } from '@/components/faq-accordion';
import { FeatureTabs } from '@/components/feature-tabs';
import { NewsletterFooter } from '@/components/newsletter-footer';
import {
    OrderStatus,
    type OrderEvent,
    type OrderStage,
} from '@/components/order-status';
import { ScrollStory } from '@/components/scroll-story';
import { StatsBand } from '@/components/stats-band';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, home, login, register } from '@/routes';
import tracking from '@/routes/tracking';
import type { Auth, Team } from '@/types';

interface WelcomeProps {
    auth: Auth;
    currentTeam: Team | null;
    stats: {
        parcels: number;
        scans: number;
        routes: number;
        teams: number;
        sampleTracking: string | null;
    };
}

const STAGES: OrderStage[] = [
    'ordered',
    'packed',
    'shipped',
    'out',
    'delivered',
];

const STAGE_LABELS: Record<OrderStage, string> = {
    ordered: 'Label created',
    packed: 'Picked up',
    shipped: 'In transit',
    out: 'Out for delivery',
    delivered: 'Delivered',
};

function Reveal({
    children,
    delay = 0,
    className = '',
}: {
    children: ReactNode;
    delay?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            data-visible={visible}
            style={{ transitionDelay: `${delay}ms` }}
            className={`welcome-reveal ${className}`}
        >
            {children}
        </div>
    );
}

function SectionHeading({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: ReactNode;
    description?: string;
}) {
    return (
        <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-[var(--ink)] text-[var(--signal-soft)] dark:text-[var(--signal)]">
                {eyebrow}
            </p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.035em] text-[var(--ink)] sm:text-4xl lg:text-[42px] lg:leading-[1.1] dark:text-[var(--ink)]">
                {title}
            </h2>
            {description && (
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                    {description}
                </p>
            )}
        </Reveal>
    );
}

function SectionAccents({
    first,
    second,
    className = 'z-0',
}: {
    first: ReactNode;
    second: ReactNode;
    className?: string;
}) {
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        >
            <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full opacity-[0.14]"
            >
                <path
                    d="M100 2C72 15 92 34 72 48s-6 31-30 37S16 92 0 99"
                    fill="none"
                    stroke="var(--signal)"
                    strokeDasharray="1 2.5"
                    strokeLinecap="round"
                    strokeWidth=".45"
                />
            </svg>
            <div className="welcome-float absolute top-7 right-5 grid size-10 place-items-center rounded-[14px] border border-border/80 bg-card/85 text-[var(--chart-2)] shadow-[0_10px_24px_-12px_rgb(20_27_35/0.4)] backdrop-blur-sm sm:right-8">
                {first}
            </div>
            <div
                className="welcome-float absolute bottom-7 left-5 grid size-9 place-items-center rounded-xl border border-border/70 bg-card/80 text-[var(--chart-3)] shadow-[0_9px_22px_-12px_rgb(20_27_35/0.38)] backdrop-blur-sm sm:left-8"
                style={{ animationDelay: '-2.4s' }}
            >
                {second}
            </div>
        </div>
    );
}

function HeroDemo() {
    const [stageIndex, setStageIndex] = useState(2);
    const [playing, setPlaying] = useState(true);
    const eta = useRef(
        new Date(Date.now() + 2 * 86_400_000).setHours(17, 0, 0, 0),
    ).current;

    const events: OrderEvent[] = [
        {
            id: 'scan-delivered',
            at: new Date(eta - 2 * 3_600_000),
            title: 'Delivered to recipient',
            place: 'Dallas, TX',
        },
        {
            id: 'scan-out',
            at: new Date(eta - 6 * 3_600_000),
            title: 'Out for delivery',
            place: 'Dallas, TX',
        },
        {
            id: 'scan-transit',
            at: new Date(eta - 26 * 3_600_000),
            title: 'Arrived at sorting hub',
            place: 'Central sorting',
        },
        {
            id: 'scan-picked',
            at: new Date(eta - 45 * 3_600_000),
            title: 'Picked up from sender',
            place: 'Austin, TX',
        },
        {
            id: 'scan-created',
            at: new Date(eta - 48 * 3_600_000),
            title: 'Shipping label created',
            place: 'Austin, TX',
        },
    ];

    const stage = STAGES[stageIndex];
    const visibleEvents = events.slice(events.length - (stageIndex + 1));

    useEffect(() => {
        if (!playing) {
            return;
        }

        const timer = window.setInterval(() => {
            setStageIndex((index) => (index + 1) % STAGES.length);
        }, 3400);

        return () => window.clearInterval(timer);
    }, [playing]);

    return (
        <div className="relative mx-auto w-full max-w-[460px]">
            <div
                aria-hidden="true"
                className="welcome-grid grid-dots absolute -inset-8 -z-10 rounded-[40px] opacity-70"
            />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="eyebrow flex items-center gap-2">
                    <span className="meridian-breathe inline-block size-1.5 rounded-full bg-[var(--signal)]" />
                    Live scan playback
                </span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        aria-label="Previous scan"
                        onClick={() => {
                            setPlaying(false);
                            setStageIndex(
                                (index) =>
                                    (index - 1 + STAGES.length) % STAGES.length,
                            );
                        }}
                        className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ChevronLeft className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        aria-label={
                            playing ? 'Pause playback' : 'Play playback'
                        }
                        onClick={() => setPlaying((value) => !value)}
                        className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
                    >
                        {playing ? (
                            <Pause className="size-3" />
                        ) : (
                            <Play className="size-3" />
                        )}
                    </button>
                    <button
                        type="button"
                        aria-label="Next scan"
                        onClick={() => {
                            setPlaying(false);
                            setStageIndex(
                                (index) => (index + 1) % STAGES.length,
                            );
                        }}
                        className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ChevronRight className="size-3.5" />
                    </button>
                </div>
            </div>

            <OrderStatus
                number="MP-26-7K2Q9A"
                status={stage}
                eta={new Date(eta)}
                window="by 5pm"
                address="Dallas, TX"
                carrier="Meridian Dispatch"
                tracking="MP-26-7K2Q9A"
                events={visibleEvents}
                visibleEvents={3}
                onCancel={async () => {
                    throw new Error(
                        'Demo parcel only — sign in to manage real shipments.',
                    );
                }}
            />

            <div className="mt-4 grid grid-cols-5 gap-1 px-1">
                {STAGES.map((item, index) => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => {
                            setPlaying(false);
                            setStageIndex(index);
                        }}
                        className={`rounded-md border px-1 py-1.5 text-center text-[10px] font-medium transition-all duration-300 ${
                            index === stageIndex
                                ? 'border-[var(--signal)] bg-[var(--signal-soft)] text-[var(--ink)] dark:text-[var(--signal)]'
                                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                        }`}
                    >
                        {STAGE_LABELS[item].split(' ')[0]}
                    </button>
                ))}
            </div>
        </div>
    );
}

function BookingVisual() {
    return (
        <div className="w-[248px] rounded-xl border border-border bg-card p-4 text-card-foreground">
            <div className="flex items-center justify-between">
                <span className="eyebrow">Waybill</span>
                <span className="rounded-full bg-[var(--signal-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink)] dark:text-[var(--signal)]">
                    Express
                </span>
            </div>
            <p className="num mt-3 font-mono text-[15px] font-medium">
                MP-26-7K2Q9A
            </p>
            <div className="mt-4 flex items-center gap-2 text-[12px]">
                <span className="font-medium">Austin</span>
                <span className="h-px flex-1 bg-border" />
                <ArrowRight className="size-3 text-[var(--ink)] dark:text-[var(--signal)]" />
                <span className="h-px flex-1 bg-border" />
                <span className="font-medium">Dallas</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-dashed border-border pt-3 text-[10px] text-muted-foreground">
                <div>
                    <p className="eyebrow">Sender</p>
                    <p className="mt-0.5 text-[11px] text-foreground">
                        Maya Chen
                    </p>
                </div>
                <div>
                    <p className="eyebrow">Recipient</p>
                    <p className="mt-0.5 text-[11px] text-foreground">
                        Daniel Okafor
                    </p>
                </div>
            </div>
            <div className="receipt-barcode mt-4 h-7 text-foreground" />
        </div>
    );
}

function RouteVisual() {
    return (
        <div className="w-[248px] rounded-xl border border-border bg-card p-4 text-card-foreground">
            <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium">
                    RT-AUS-01
                </span>
                <span className="rounded-full bg-[var(--signal-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink)] dark:text-[var(--signal)]">
                    Dispatched
                </span>
            </div>
            <p className="mt-3 text-[15px] font-medium tracking-[-0.02em]">
                Austin to Dallas express
            </p>
            <div className="mt-3 flex items-center gap-2.5 rounded-lg bg-secondary/70 p-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--ink)] text-[10px] font-semibold text-background dark:bg-[var(--signal)] dark:text-[var(--ink)]">
                    MC
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium">
                        Maya Chen
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                        Van 01 · Courier
                    </p>
                </div>
                <Truck className="size-3.5 text-muted-foreground" />
            </div>
            <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>Departed 06:40</span>
                <span className="num font-medium text-foreground">
                    38 parcels
                </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                <div className="h-full w-2/3 rounded-full bg-[var(--signal)]" />
            </div>
        </div>
    );
}

function ScanVisual() {
    const scans = [
        { title: 'Picked up from sender', place: 'Austin, TX', delay: 0 },
        {
            title: 'Arrived at sorting hub',
            place: 'Central sorting',
            delay: 120,
        },
        { title: 'Out for delivery', place: 'Dallas, TX', delay: 240 },
        { title: 'Delivered to recipient', place: 'Dallas, TX', delay: 360 },
    ];

    return (
        <div className="w-[248px] rounded-xl border border-border bg-card p-4 text-card-foreground">
            <div className="flex items-center justify-between">
                <span className="eyebrow">Scan history</span>
                <span className="num font-mono text-[11px] font-medium">
                    4 / 5
                </span>
            </div>
            <ol className="mt-4 space-y-3">
                {scans.map((scan) => (
                    <li
                        key={scan.title}
                        style={{ animationDelay: `${scan.delay}ms` }}
                        className="welcome-scan-item flex gap-2.5"
                    >
                        <span className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border border-[var(--signal)] bg-[var(--signal)]">
                            <Check
                                className="size-2 text-[var(--ink)]"
                                strokeWidth={3}
                            />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-[11px] font-medium">
                                {scan.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                                {scan.place}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}

function NotifyVisual() {
    return (
        <div className="w-[248px] rounded-xl border border-border bg-card p-4 text-card-foreground">
            <div className="flex items-center justify-between">
                <span className="eyebrow">Delivery notices</span>
                <CircleCheck className="size-3.5 text-[var(--signal)]" />
            </div>
            <div className="mt-3 space-y-2.5">
                <div className="rounded-lg border border-border bg-secondary/60 p-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                        <span className="font-medium">SMS · Twilio</span>
                        <span className="text-muted-foreground">Delivered</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                        parcel MP-26-7K2Q9A was booked with Meridian Dispatch.
                    </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/60 p-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                        <span className="font-medium">
                            WhatsApp · Cloud API
                        </span>
                        <span className="text-muted-foreground">Delivered</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                        is on its way to you from Meridian Dispatch.
                    </p>
                </div>
            </div>
        </div>
    );
}

function DashboardPanel() {
    const bars = [38, 52, 44, 68, 61, 84, 72, 90, 66, 78, 95, 82, 74, 88];
    const metrics = [
        { label: 'Active parcels', value: '24' },
        { label: 'Out for delivery', value: '06' },
        { label: 'On-time rate', value: '96.4%' },
        { label: 'COD due', value: '$1,240' },
    ];

    return (
        <div className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-[1fr_1.1fr]">
            <div>
                <p className="eyebrow">Operations overview</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    {metrics.map((metric) => (
                        <div
                            key={metric.label}
                            className="rounded-lg border border-border bg-background/60 p-3"
                        >
                            <p className="text-[10px] text-muted-foreground">
                                {metric.label}
                            </p>
                            <p className="num mt-1 text-xl font-medium tracking-[-0.03em]">
                                {metric.value}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex flex-col justify-between rounded-lg border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium">14-day intake</p>
                    <span className="eyebrow">Parcels / day</span>
                </div>
                <div className="mt-5 flex h-24 items-end gap-1.5">
                    {bars.map((height, index) => (
                        <div
                            key={index}
                            style={{ height: `${height}%` }}
                            className={`flex-1 rounded-t-[3px] transition-all duration-500 ${
                                index === bars.length - 3
                                    ? 'bg-[var(--signal)]'
                                    : 'bg-[var(--primary)]/30'
                            }`}
                        />
                    ))}
                </div>
                <div className="mt-3 flex justify-between text-[10px] text-muted-foreground">
                    <span>13 Dec</span>
                    <span>Today</span>
                </div>
            </div>
        </div>
    );
}

function ParcelsPanel() {
    const rows = [
        {
            code: 'MP-26-7K2Q9A',
            recipient: 'Daniel Okafor',
            route: 'RT-AUS-01',
            status: 'Delivered',
            tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        },
        {
            code: 'MP-26-4B8R2C',
            recipient: 'Elena Rossi',
            route: 'RT-SEA-03',
            status: 'In transit',
            tone: 'bg-[var(--primary)]/12 text-[var(--primary)]',
        },
        {
            code: 'MP-26-9M1T5X',
            recipient: 'Tomás Vega',
            route: 'RT-MIA-04',
            status: 'Out for delivery',
            tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
        },
        {
            code: 'MP-26-2P6N8L',
            recipient: 'Maya Chen',
            route: 'RT-CHI-02',
            status: 'Exception',
            tone: 'bg-destructive/10 text-destructive',
        },
    ];

    return (
        <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
                <p className="eyebrow">Parcel register</p>
                <span className="text-[11px] text-muted-foreground">
                    Filtered · 38 results
                </span>
            </div>
            <div className="mt-4 overflow-hidden rounded-lg border border-border">
                <div className="hidden grid-cols-[1.2fr_1fr_0.8fr_0.9fr] gap-3 bg-secondary/60 px-3 py-2 text-[10px] font-medium text-muted-foreground sm:grid">
                    <span>Tracking</span>
                    <span>Recipient</span>
                    <span>Route</span>
                    <span>Status</span>
                </div>
                {rows.map((row) => (
                    <div
                        key={row.code}
                        className="grid grid-cols-[1.2fr_1fr_0.8fr_0.9fr] items-center gap-3 border-t border-border px-3 py-2.5 text-[11px] first:border-t-0"
                    >
                        <span className="font-mono font-medium">
                            {row.code}
                        </span>
                        <span className="truncate text-muted-foreground">
                            {row.recipient}
                        </span>
                        <span className="font-mono text-muted-foreground">
                            {row.route}
                        </span>
                        <span>
                            <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${row.tone}`}
                            >
                                {row.status}
                            </span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function RoutesPanel() {
    const routes = [
        {
            code: 'RT-AUS-01',
            name: 'Austin to Dallas express',
            courier: 'MC',
            status: 'Dispatched',
            progress: 72,
        },
        {
            code: 'RT-CHI-02',
            name: 'Chicago metro loop',
            courier: 'DO',
            status: 'Dispatched',
            progress: 48,
        },
        {
            code: 'RT-SEA-03',
            name: 'Puget Sound same day',
            courier: 'ER',
            status: 'Planned',
            progress: 12,
        },
    ];

    return (
        <div className="grid gap-3 rounded-xl border border-border bg-card p-5 md:grid-cols-3">
            {routes.map((route) => (
                <div
                    key={route.code}
                    className="rounded-lg border border-border bg-background/60 p-3.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-medium">
                            {route.code}
                        </span>
                        <span className="eyebrow">{route.status}</span>
                    </div>
                    <p className="mt-2 text-[13px] leading-snug font-medium">
                        {route.name}
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                        <span className="flex size-6 items-center justify-center rounded-full bg-[var(--ink)] text-[9px] font-semibold text-background dark:bg-[var(--signal)] dark:text-[var(--ink)]">
                            {route.courier}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                            Courier assigned
                        </span>
                    </div>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
                        <div
                            className="h-full rounded-full bg-[var(--signal)]"
                            style={{ width: `${route.progress}%` }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

function IntegrationsPanel() {
    return (
        <div className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MessageSquareText className="size-4 text-[var(--primary)]" />
                        <span className="text-[13px] font-medium">
                            SMS gateway
                        </span>
                    </div>
                    <span className="rounded-full bg-[var(--signal-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink)] dark:text-[var(--signal)]">
                        Connected
                    </span>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                    Twilio or Africa&apos;s Talking · credentials encrypted at
                    rest
                </p>
                <div className="mt-4 space-y-1.5 border-t border-border pt-3 font-mono text-[10px] text-muted-foreground">
                    <div className="flex justify-between">
                        <span>Account SID</span>
                        <span>AC••••••••7f2a</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Messaging service</span>
                        <span>MG••••••••91c</span>
                    </div>
                </div>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Radio className="size-4 text-[var(--primary)]" />
                        <span className="text-[13px] font-medium">
                            WhatsApp Cloud API
                        </span>
                    </div>
                    <span className="rounded-full bg-[var(--signal-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink)] dark:text-[var(--signal)]">
                        Connected
                    </span>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                    Meta approved parcel template · sender &amp; recipient
                    alerts
                </p>
                <div className="mt-4 space-y-1.5 border-t border-border pt-3 font-mono text-[10px] text-muted-foreground">
                    <div className="flex justify-between">
                        <span>Phone number ID</span>
                        <span>108••••••••42</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Template</span>
                        <span>parcel_booked_v1</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TeamPanel() {
    const roles = [
        {
            name: 'Owner',
            count: '1',
            access: 'Full workspace & team management',
        },
        {
            name: 'Admin',
            count: '2',
            access: 'Invite members, configure channels',
        },
        {
            name: 'Member',
            count: '4',
            access: 'Book, scan and dispatch parcels',
        },
    ];

    return (
        <div className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-[1fr_1.2fr]">
            <div className="rounded-lg border border-border bg-background/60 p-4">
                <p className="eyebrow">Access control</p>
                <p className="mt-2 text-[13px] font-medium">Role-based teams</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                    Every workspace is scoped by team, with invitations,
                    expiring links, two-factor authentication and passkeys built
                    in.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                    {['2FA', 'Passkeys', 'Invitations', 'Scoped data'].map(
                        (tag) => (
                            <span
                                key={tag}
                                className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground"
                            >
                                {tag}
                            </span>
                        ),
                    )}
                </div>
            </div>
            <div className="divide-y divide-border rounded-lg border border-border bg-background/60">
                {roles.map((role) => (
                    <div
                        key={role.name}
                        className="flex items-center gap-3 px-4 py-3"
                    >
                        <span className="rounded-md bg-[var(--signal-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)] dark:text-[var(--signal)]">
                            {role.name}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] text-muted-foreground">
                                {role.access}
                            </p>
                        </div>
                        <span className="num font-mono text-[11px]">
                            {role.count}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Header({
    auth,
    currentTeam,
}: Pick<WelcomeProps, 'auth' | 'currentTeam'>) {
    const [scrolled, setScrolled] = useState(false);
    const progressRef = useRef<HTMLDivElement>(null);
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    useEffect(() => {
        let frame = 0;

        const update = () => {
            frame = 0;
            const scroll = window.scrollY;
            const max =
                document.documentElement.scrollHeight - window.innerHeight;
            setScrolled(scroll > 12);
            if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scroll / max) : 0})`;
            }
        };

        const onScroll = () => {
            if (frame === 0) {
                frame = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame !== 0) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, []);

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                scrolled
                    ? 'border-b border-border bg-background/85 backdrop-blur-xl'
                    : 'border-b border-transparent bg-transparent'
            }`}
        >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
                <Link href={home()} className="group flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-card transition-transform duration-500 group-hover:-rotate-6">
                        <AppLogoIcon className="size-4 text-[var(--ink)] dark:text-[var(--signal)]" />
                    </span>
                    <span className="flex items-baseline gap-1.5">
                        <span className="text-[15px] font-semibold tracking-[-0.03em] text-[var(--ink)]">
                            Meridian
                        </span>
                        <span className="eyebrow hidden sm:inline">
                            Dispatch
                        </span>
                    </span>
                </Link>

                <nav
                    aria-label="Sections"
                    className="hidden items-center gap-7 text-[13px] text-muted-foreground md:flex"
                >
                    {[
                        ['Platform', '#platform'],
                        ['How it works', '#how-it-works'],
                        ['Track', '#track'],
                        ['FAQ', '#faq'],
                    ].map(([label, href]) => (
                        <a
                            key={href}
                            href={href}
                            className="transition-colors duration-300 hover:text-[var(--ink)] dark:hover:text-foreground"
                        >
                            {label}
                        </a>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <PwaInstallPrompt />
                    <button
                        type="button"
                        aria-label={`Switch to ${resolvedAppearance === 'dark' ? 'light' : 'dark'} theme`}
                        onClick={() =>
                            updateAppearance(
                                resolvedAppearance === 'dark'
                                    ? 'light'
                                    : 'dark',
                            )
                        }
                        className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </button>
                    {auth.user ? (
                        <Link
                            href={dashboardUrl}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 py-2 text-[12.5px] font-medium text-background transition-transform duration-300 hover:-translate-y-0.5 dark:bg-[var(--signal)] dark:text-[var(--ink)]"
                        >
                            Dashboard
                            <ArrowUpRight className="size-3.5" />
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={login()}
                                className="hidden rounded-lg px-3 py-2 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
                            >
                                Log in
                            </Link>
                            <Link
                                href={register()}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 py-2 text-[12.5px] font-medium text-background transition-transform duration-300 hover:-translate-y-0.5 dark:bg-[var(--signal)] dark:text-[var(--ink)]"
                            >
                                Get started
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        </>
                    )}
                </div>
            </div>
            <div
                ref={progressRef}
                aria-hidden="true"
                className="h-px origin-left bg-[var(--signal)]"
                style={{ transform: 'scaleX(0)' }}
            />
        </header>
    );
}

export default function Welcome({ auth, currentTeam, stats }: WelcomeProps) {
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    return (
        <>
            <Head title="Meridian Dispatch — Parcel operations, accounted for" />
            <div className="min-h-screen bg-background text-foreground">
                <Header auth={auth} currentTeam={currentTeam} />

                <main>
                    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
                        <div
                            aria-hidden="true"
                            className="welcome-grid grid-dots pointer-events-none absolute inset-0 opacity-60"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
                        />
                        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
                            <div>
                                <Reveal>
                                    <AnnouncementPill
                                        badge="New"
                                        more="What's inside"
                                        card={
                                            <div className="p-5">
                                                <p className="eyebrow">
                                                    In this release
                                                </p>
                                                <ul className="mt-3 space-y-2.5 text-[13px]">
                                                    <li className="flex items-start gap-2">
                                                        <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--signal)]" />
                                                        SMS &amp; WhatsApp
                                                        booking notices,
                                                        encrypted per team
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--signal)]" />
                                                        Public tracking lookup
                                                        that keeps addresses
                                                        private
                                                    </li>
                                                    <li className="flex items-start gap-2">
                                                        <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--signal)]" />
                                                        Scan lifecycle
                                                        enforcement &amp; COD
                                                        tracking
                                                    </li>
                                                </ul>
                                                <Link
                                                    href={tracking.index()}
                                                    className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium underline underline-offset-4"
                                                >
                                                    Try public tracking
                                                    <ArrowUpRight className="size-3" />
                                                </Link>
                                            </div>
                                        }
                                    >
                                        Parcel operations, end to end
                                    </AnnouncementPill>
                                </Reveal>

                                <Reveal delay={90}>
                                    <h1 className="mt-8 text-[44px] leading-[1.02] font-medium tracking-[-0.045em] text-[var(--ink)] sm:text-[62px] lg:text-[68px]">
                                        Every parcel,
                                        <br />
                                        <span
                                            className="relative inline-block"
                                            style={{
                                                textShadow:
                                                    '0 0 16px color-mix(in oklab, var(--signal) 22%, transparent), 0 0 34px color-mix(in oklab, var(--chart-3) 12%, transparent)',
                                            }}
                                        >
                                            accounted for.
                                            <span
                                                aria-hidden="true"
                                                className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[var(--signal)] opacity-75 shadow-[0_0_12px_color-mix(in_oklab,var(--signal)_35%,transparent)]"
                                            />
                                        </span>
                                    </h1>
                                </Reveal>

                                <Reveal delay={180}>
                                    <p className="mt-7 max-w-xl text-[16px] leading-[1.7] text-muted-foreground">
                                        Meridian Dispatch is a team workspace
                                        for booking shipments, assigning
                                        couriers and delivery routes, recording
                                        every scan from pickup to doorstep, and
                                        notifying customers over SMS and
                                        WhatsApp — with a private tracking link
                                        for every parcel.
                                    </p>
                                </Reveal>

                                <Reveal delay={260}>
                                    <div className="mt-9 flex flex-wrap items-center gap-3">
                                        <Link
                                            href={
                                                auth.user
                                                    ? dashboardUrl
                                                    : register()
                                            }
                                            className="inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-5 py-3 text-[13.5px] font-medium text-background transition-all duration-300 hover:-translate-y-0.5 dark:bg-[var(--signal)] dark:text-[var(--ink)]"
                                        >
                                            {auth.user
                                                ? 'Open dashboard'
                                                : 'Start dispatching'}
                                            <ArrowRight className="size-4" />
                                        </Link>
                                        <Link
                                            href={tracking.index()}
                                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-[13.5px] font-medium text-[var(--ink)] transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30"
                                        >
                                            <ScanLine className="size-4 text-[var(--ink)] dark:text-[var(--signal)]" />
                                            Track a parcel
                                        </Link>
                                    </div>
                                </Reveal>

                                <Reveal delay={340}>
                                    <div className="mt-11 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-6 text-[12px] text-muted-foreground">
                                        {[
                                            {
                                                icon: Users,
                                                label: 'Scoped team workspaces',
                                            },
                                            {
                                                icon: ShieldCheck,
                                                label: '2FA & passkeys',
                                            },
                                            {
                                                icon: MessageSquareText,
                                                label: 'SMS & WhatsApp alerts',
                                            },
                                        ].map((item) => (
                                            <span
                                                key={item.label}
                                                className="flex items-center gap-2"
                                            >
                                                <item.icon className="size-3.5 text-[var(--ink)] dark:text-[var(--signal)]" />
                                                {item.label}
                                            </span>
                                        ))}
                                    </div>
                                </Reveal>
                            </div>

                            <Reveal
                                delay={200}
                                className="relative isolate lg:pl-4"
                            >
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-10"
                                >
                                    <svg
                                        viewBox="0 0 460 420"
                                        preserveAspectRatio="none"
                                        className="absolute -inset-x-5 top-4 h-[calc(100%-2rem)] w-[calc(100%+2.5rem)] opacity-35"
                                    >
                                        <path
                                            d="M30 310C72 310 64 76 174 76s95 210 174 210 53-90 82-90"
                                            fill="none"
                                            stroke="var(--signal)"
                                            strokeDasharray="3 8"
                                            strokeLinecap="round"
                                            strokeWidth="2"
                                        />
                                        <circle
                                            cx="30"
                                            cy="310"
                                            r="4"
                                            fill="var(--chart-2)"
                                        />
                                        <circle
                                            cx="430"
                                            cy="196"
                                            r="4"
                                            fill="var(--chart-3)"
                                        />
                                    </svg>
                                    <div className="welcome-float absolute -top-6 right-4 grid size-14 place-items-center rounded-2xl border border-white/70 bg-card shadow-[0_14px_32px_-12px_rgb(20_27_35/0.38),inset_0_1px_0_rgb(255_255_255/0.8)] dark:border-white/10 dark:shadow-[0_14px_32px_-12px_rgb(0_0_0/0.65),inset_0_1px_0_rgb(255_255_255/0.12)]">
                                        <svg
                                            viewBox="0 0 48 48"
                                            className="size-9 drop-shadow-[0_5px_4px_rgb(20_27_35/0.2)]"
                                        >
                                            <path
                                                d="m24 5 17 9.5v19L24 43 7 33.5v-19L24 5Z"
                                                fill="var(--signal)"
                                            />
                                            <path
                                                d="M24 24 7 14.5m17 9.5 17-9.5M24 24v19"
                                                fill="none"
                                                stroke="var(--ink)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeOpacity=".64"
                                                strokeWidth="1.7"
                                            />
                                            <path
                                                d="m24 5 17 9.5-17 9.5L7 14.5 24 5Z"
                                                fill="var(--signal-soft)"
                                                opacity=".9"
                                            />
                                            <path
                                                d="m24 24 17-9.5v19L24 43V24Z"
                                                fill="var(--chart-3)"
                                                opacity=".52"
                                            />
                                        </svg>
                                    </div>
                                    <div
                                        className="welcome-float absolute top-[38%] -left-4 grid size-11 rotate-[-9deg] place-items-center rounded-2xl border border-border/80 bg-card/95 text-[var(--chart-2)] shadow-[0_12px_28px_-12px_rgb(20_27_35/0.45)] backdrop-blur-sm"
                                        style={{ animationDelay: '-1.6s' }}
                                    >
                                        <ScanLine className="size-5" />
                                    </div>
                                    <div
                                        className="welcome-float absolute right-[-12px] bottom-[17%] grid size-12 rotate-[8deg] place-items-center rounded-2xl border border-border/80 bg-card/95 text-[var(--chart-3)] shadow-[0_12px_28px_-12px_rgb(20_27_35/0.45)] backdrop-blur-sm"
                                        style={{ animationDelay: '-3.2s' }}
                                    >
                                        <Truck className="size-5" />
                                    </div>
                                </div>
                                <HeroDemo />
                            </Reveal>
                        </div>
                    </section>

                    <section className="relative isolate overflow-hidden border-y border-border bg-card/50">
                        <SectionAccents
                            first={<Package className="size-[18px]" />}
                            second={<Radio className="size-4" />}
                        />
                        <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:px-8">
                            <p className="eyebrow mb-6 text-center">
                                Live from the workspace
                            </p>
                            <StatsBand
                                stats={[
                                    {
                                        value: stats.parcels,
                                        label: 'Parcels booked',
                                    },
                                    {
                                        value: stats.scans,
                                        label: 'Tracking scans recorded',
                                    },
                                    {
                                        value: stats.routes,
                                        label: 'Delivery routes',
                                    },
                                    {
                                        value: stats.teams,
                                        label: 'Team workspaces',
                                    },
                                ]}
                            />
                        </div>
                    </section>

                    <section
                        id="platform"
                        className="relative isolate mx-auto max-w-6xl overflow-hidden px-5 py-24 sm:px-8 sm:py-32"
                    >
                        <SectionAccents
                            first={<Truck className="size-[18px]" />}
                            second={<ScanLine className="size-4" />}
                        />
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 280 150"
                            fill="none"
                            className="pointer-events-none absolute top-[34%] right-5 z-0 hidden w-56 text-[var(--signal)] opacity-25 sm:block lg:right-12 lg:w-64"
                        >
                            <path
                                d="M12 112C56 112 48 38 100 38S143 118 192 118 226 48 268 48"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                className="platform-route-flow"
                            />
                            <circle
                                cx="12"
                                cy="112"
                                r="5"
                                fill="currentColor"
                            />
                            <circle
                                cx="100"
                                cy="38"
                                r="6"
                                fill="currentColor"
                                className="platform-route-node"
                            />
                            <rect
                                x="250"
                                y="30"
                                width="28"
                                height="28"
                                rx="8"
                                fill="var(--background)"
                                stroke="currentColor"
                                strokeWidth="1.5"
                            />
                            <path
                                d="M257 39h14v10h-14zM257 42h14M261 39v10"
                                stroke="currentColor"
                                strokeWidth="1.25"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <div className="relative z-10">
                            <SectionHeading
                                eyebrow="The platform"
                                title={
                                    <>
                                        One control room for the
                                        <br className="hidden sm:block" /> whole
                                        delivery
                                    </>
                                }
                                description="From the first waybill to the final scan, every part of the operation shares the same record."
                            />

                            <Reveal delay={100} className="mt-14">
                                <FeatureTabs
                                    scrollControlled
                                    tabs={[
                                        {
                                            id: 'dashboard',
                                            label: 'Dashboard',
                                            content: <DashboardPanel />,
                                        },
                                        {
                                            id: 'parcels',
                                            label: 'Parcels',
                                            content: <ParcelsPanel />,
                                        },
                                        {
                                            id: 'routes',
                                            label: 'Routes & couriers',
                                            content: <RoutesPanel />,
                                        },
                                        {
                                            id: 'messaging',
                                            label: 'Messaging',
                                            content: <IntegrationsPanel />,
                                        },
                                        {
                                            id: 'teams',
                                            label: 'Team access',
                                            content: <TeamPanel />,
                                        },
                                    ]}
                                />
                            </Reveal>
                        </div>
                    </section>

                    <section
                        id="how-it-works"
                        className="relative isolate border-y border-border bg-background py-24 sm:py-32"
                    >
                        <SectionAccents
                            first={<ScanLine className="size-[18px]" />}
                            second={<Truck className="size-4" />}
                        />
                        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
                            <SectionHeading
                                eyebrow="How it works"
                                title="Follow a parcel, end to end"
                                description="Scroll to move through the lifecycle — the record follows the shipment, not the other way around."
                            />
                            <div className="mt-16">
                                <ScrollStory
                                    side="end"
                                    steps={[
                                        {
                                            title: 'Book & print the label',
                                            body: 'Capture sender and recipient details, dimensions, declared value and cash-on-delivery amount. A unique tracking number and the first scan are created immediately.',
                                            visual: <BookingVisual />,
                                        },
                                        {
                                            title: 'Assign a courier & route',
                                            body: 'Group shipments onto a delivery route, assign a team member as courier and set the expected arrival window.',
                                            visual: <RouteVisual />,
                                        },
                                        {
                                            title: 'Scan every checkpoint',
                                            body: 'Record pickup, hub arrival, out-for-delivery and delivery scans. Invalid transitions are rejected so the timeline stays truthful.',
                                            visual: <ScanVisual />,
                                        },
                                        {
                                            title: 'Deliver & notify',
                                            body: 'On booking, senders and recipients receive SMS or WhatsApp notices through your configured provider, with a status visible on each parcel.',
                                            visual: <NotifyVisual />,
                                        },
                                    ]}
                                />
                            </div>
                        </div>
                    </section>

                    <section
                        id="track"
                        className="relative isolate mx-auto max-w-6xl overflow-hidden px-5 py-24 sm:px-8 sm:py-32"
                    >
                        <SectionAccents
                            first={<Radio className="size-[18px]" />}
                            second={<Package className="size-4" />}
                        />
                        <div className="surface relative z-10 grid items-center gap-10 p-7 sm:p-12 lg:grid-cols-[0.9fr_1.1fr]">
                            <Reveal>
                                <p className="eyebrow text-[var(--ink)] dark:text-[var(--signal)]">
                                    Public tracking
                                </p>
                                <h2 className="mt-4 text-3xl font-medium tracking-[-0.035em] sm:text-4xl">
                                    Give customers the answer before they ask.
                                </h2>
                                <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">
                                    A public lookup page shows the route,
                                    current location and scan history for a
                                    tracking number — without exposing names,
                                    phone numbers or street addresses.
                                </p>
                                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <Clock3 className="size-3.5 text-[var(--ink)] dark:text-[var(--signal)]" />
                                        Rate limited lookup
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <ShieldCheck className="size-3.5 text-[var(--ink)] dark:text-[var(--signal)]" />
                                        Customer-safe fields only
                                    </span>
                                </div>
                            </Reveal>

                            <Reveal delay={120}>
                                <div className="rounded-xl border border-border bg-background/70 p-5">
                                    <div className="flex items-center justify-between">
                                        <span className="eyebrow">
                                            Tracking lookup
                                        </span>
                                        <span className="font-mono text-[10px] text-muted-foreground">
                                            /track/lookup
                                        </span>
                                    </div>
                                    <Form
                                        action={tracking.lookup()}
                                        method="get"
                                        className="mt-4 flex flex-col gap-2 sm:flex-row"
                                    >
                                        {({ processing }) => (
                                            <>
                                                <input
                                                    type="text"
                                                    name="q"
                                                    defaultValue={
                                                        stats.sampleTracking ??
                                                        ''
                                                    }
                                                    placeholder="MP-26-XXXXXX"
                                                    aria-label="Tracking number"
                                                    className="min-w-0 flex-1 rounded-lg border border-input bg-card px-3.5 py-2.5 font-mono text-[13px] transition-colors outline-none placeholder:text-muted-foreground focus:border-ring"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--ink)] px-4 py-2.5 text-[13px] font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-[var(--signal)] dark:text-[var(--ink)]"
                                                >
                                                    {processing
                                                        ? 'Looking up'
                                                        : 'Look up'}
                                                    <ArrowUpRight className="size-3.5" />
                                                </button>
                                            </>
                                        )}
                                    </Form>
                                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground">
                                        <Package className="size-3.5" />
                                        <span>
                                            Try a seeded tracking number from
                                            this workspace
                                        </span>
                                        {stats.sampleTracking && (
                                            <span className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-foreground">
                                                {stats.sampleTracking}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Reveal>
                        </div>
                    </section>

                    <section
                        id="faq"
                        className="relative isolate overflow-hidden border-t border-border bg-card/40 py-24 sm:py-32"
                    >
                        <SectionAccents
                            first={<ShieldCheck className="size-[18px]" />}
                            second={<MessageSquareText className="size-4" />}
                        />
                        <div className="relative z-10 mx-auto grid max-w-5xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
                            <Reveal>
                                <p className="eyebrow text-[var(--ink)] dark:text-[var(--signal)]">
                                    Details
                                </p>
                                <h2 className="mt-4 text-3xl font-medium tracking-[-0.035em]">
                                    Questions, answered
                                </h2>
                                <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                                    Built as a real, multi-team Laravel
                                    application — not a static mockup.
                                </p>
                                <a
                                    href="#top"
                                    className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ink)] underline underline-offset-4 dark:text-[var(--signal)]"
                                    onClick={(event) => {
                                        event.preventDefault();
                                        window.scrollTo({
                                            top: 0,
                                            behavior: 'smooth',
                                        });
                                    }}
                                >
                                    Back to top
                                    <ArrowDown className="size-3.5 rotate-180" />
                                </a>
                            </Reveal>
                            <Reveal delay={100}>
                                <FaqAccordion
                                    defaultOpen={[0]}
                                    items={[
                                        {
                                            question:
                                                'What can I manage in a team workspace?',
                                            answer: 'Each team has its own parcels, delivery routes, couriers, message integrations and role-based memberships. Owners and admins can invite members and manage channel credentials; all members can book parcels, assign couriers and record scans.',
                                        },
                                        {
                                            question:
                                                'How does public tracking protect customer data?',
                                            answer: 'The /track lookup returns only a tracking number, status, service level, origin and destination cities, current location, estimated delivery and scan history. Names, phone numbers, emails and street addresses are never included.',
                                        },
                                        {
                                            question:
                                                'Which messaging providers are supported?',
                                            answer: 'SMS supports Twilio and Africa’s Talking (production or sandbox). WhatsApp uses the Meta Cloud API with an approved template. Credentials are encrypted at rest, and every notification is recorded with its delivery status, provider ID or error.',
                                        },
                                        {
                                            question:
                                                'Can a parcel skip a delivery stage?',
                                            answer: 'Scans follow a defined lifecycle: pending, picked up, in transit, out for delivery and delivered, with exception and cancellation paths. The API rejects scans that are not valid from the current status, and cancelled parcels cannot be scanned.',
                                        },
                                        {
                                            question: 'How is access secured?',
                                            answer: 'Authentication includes email verification, two-factor authentication, passkeys, password confirmation and team invitations with expiry. All operational routes are scoped to the current team and require verified membership.',
                                        },
                                    ]}
                                />
                            </Reveal>
                        </div>
                    </section>
                </main>

                <div className="relative isolate">
                    <SectionAccents
                        first={<Package className="size-[18px]" />}
                        second={<Truck className="size-4" />}
                        className="z-20"
                    />
                    <NewsletterFooter
                        className="relative z-10"
                        brand={{
                            name: 'Meridian',
                            href: home().url,
                            tagline: 'Parcel operations, accounted for.',
                            logo: (
                                <AppLogoIcon className="size-4 text-[var(--ink)] dark:text-[var(--signal)]" />
                            ),
                        }}
                        status={{
                            state: 'operational',
                            label: 'Tracking online',
                            href: tracking.index().url,
                        }}
                        columns={[
                            {
                                title: 'Platform',
                                links: [
                                    {
                                        label: 'Dashboard',
                                        onClick: () =>
                                            router.visit(dashboardUrl),
                                    },
                                    {
                                        label: 'Parcels',
                                        href: '#platform',
                                    },
                                    {
                                        label: 'Delivery routes',
                                        href: '#how-it-works',
                                    },
                                    {
                                        label: 'Messaging',
                                        href: '#platform',
                                    },
                                ],
                            },
                            {
                                title: 'Track',
                                links: [
                                    {
                                        label: 'Public lookup',
                                        href: tracking.index().url,
                                    },
                                    {
                                        label: 'How scans work',
                                        href: '#how-it-works',
                                    },
                                    { label: 'FAQ', href: '#faq' },
                                ],
                            },
                            {
                                title: 'Account',
                                links: auth.user
                                    ? [
                                          {
                                              label: 'Open dashboard',
                                              onClick: () =>
                                                  router.visit(dashboardUrl),
                                          },
                                          {
                                              label: 'Settings',
                                              href: '/settings/profile',
                                          },
                                      ]
                                    : [
                                          {
                                              label: 'Log in',
                                              href: login().url,
                                          },
                                          {
                                              label: 'Create an account',
                                              href: register().url,
                                          },
                                      ],
                            },
                        ]}
                        wordmark="MERIDIAN"
                    />
                </div>
            </div>
        </>
    );
}
