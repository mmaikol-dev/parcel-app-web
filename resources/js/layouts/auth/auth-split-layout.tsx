import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Moon,
    Radio,
    ShieldCheck,
    Sun,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import AppLogoIcon from '@/components/app-logo-icon';
import { PwaInstallPrompt } from '@/components/pwa-install-prompt';
import { useAppearance } from '@/hooks/use-appearance';
import { home } from '@/routes';
import tracking from '@/routes/tracking';
import type { AuthLayoutProps } from '@/types';

const COPY: Record<
    NonNullable<AuthLayoutProps['mode']>,
    {
        eyebrow: string;
        panelTitle: string;
        panelDescription: string;
        defaultTitle: string;
        defaultDescription: string;
    }
> = {
    login: {
        eyebrow: 'Operator access',
        panelTitle: 'Every parcel, accounted for.',
        panelDescription:
            'Sign in to your team’s dispatch desk to manage scans, delivery routes and customer notifications from one ledger.',
        defaultTitle: 'Log in to your account',
        defaultDescription: 'Enter your email and password below to log in',
    },
    register: {
        eyebrow: 'New operator',
        panelTitle: 'Set up your dispatch desk.',
        panelDescription:
            'Create an account to organize your team, book parcels and keep every scan in one verifiable chain of custody.',
        defaultTitle: 'Create an account',
        defaultDescription: 'Enter your details below to create your account',
    },
    default: {
        eyebrow: 'Meridian Dispatch',
        panelTitle: 'Parcel operations, accounted for.',
        panelDescription:
            'Multi-team tracking, route manifests and verified scans built for couriers who need the record to be right.',
        defaultTitle: 'Account access',
        defaultDescription: 'Continue to your Meridian Dispatch workspace',
    },
};

const STOPS = ['Ordered', 'Packed', 'Shipped', 'Out', 'Delivered'] as const;

const SCANS = [
    { id: 's0', at: '08:14', title: 'Booking confirmed', place: 'Austin desk' },
    {
        id: 's1',
        at: '09:02',
        title: 'Packed and labelled',
        place: 'Austin hub',
    },
    {
        id: 's2',
        at: '10:47',
        title: 'Departed sorting hub',
        place: 'Austin hub',
    },
    {
        id: 's3',
        at: '13:20',
        title: 'Loaded on route R-04',
        place: 'North loop',
    },
    { id: 's4', at: '15:38', title: 'Delivered · signed', place: 'Cedar Park' },
] as const;

function DispatchPreview() {
    const [stage, setStage] = useState(2);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setStage((current) => (current + 1) % STOPS.length);
        }, 3200);

        return () => window.clearInterval(timer);
    }, []);

    const visibleScans = SCANS.slice(0, stage + 1)
        .slice()
        .reverse()
        .slice(0, 3);

    return (
        <div className="mt-9 w-full max-w-lg rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="relative flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--signal)] opacity-60" />
                        <span className="relative inline-flex size-2 rounded-full bg-[var(--signal)]" />
                    </span>
                    <span className="eyebrow text-white/55">Live dispatch</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-2.5 py-1">
                    <span className="num text-[11px] font-medium text-white/85">
                        MP-26-7K2Q9A
                    </span>
                    <CopyButton
                        text="MP-26-7K2Q9A"
                        size="xs"
                        className="text-white/55 hover:bg-white/10 hover:text-white"
                    />
                </div>
            </div>

            <div className="mt-7 px-1">
                <div className="relative h-px bg-white/12">
                    <div
                        className="absolute inset-y-0 left-0 bg-[var(--signal)] transition-[width] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                            width: `${(stage / (STOPS.length - 1)) * 100}%`,
                        }}
                    />
                </div>
                <div className="-mt-[5px] flex justify-between">
                    {STOPS.map((label, index) => (
                        <div
                            key={label}
                            className="flex flex-col items-center gap-2 first:items-start last:items-end"
                        >
                            <span
                                className={`size-2.5 rounded-full border transition-all duration-700 ${
                                    index <= stage
                                        ? 'border-[var(--signal)] bg-[var(--signal)]'
                                        : 'border-white/25 bg-[#11151d]'
                                } ${index === stage ? 'ring-4 ring-[var(--signal)]/20' : ''}`}
                            />
                            <span
                                className={`text-[10px] font-medium tracking-[0.04em] transition-colors duration-700 ${
                                    index <= stage
                                        ? 'text-white/85'
                                        : 'text-white/35'
                                }`}
                            >
                                {label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-7 space-y-2 border-t border-white/10 pt-4">
                {visibleScans.map((scan) => (
                    <div
                        key={scan.id}
                        className="welcome-scan-item flex items-center justify-between gap-4 text-[12px]"
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="size-1.5 shrink-0 rounded-full bg-[var(--signal)]" />
                            <span className="truncate text-white/85">
                                {scan.title}
                            </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-white/40">
                            <span className="hidden sm:inline">
                                {scan.place}
                            </span>
                            <span className="num">{scan.at}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AuthSplitLayout({
    children,
    title,
    description,
    mode = 'default',
    eyebrow,
    panelTitle,
    panelDescription,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const content = COPY[mode];

    return (
        <div className="grid min-h-svh lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[var(--ink)] p-10 text-white lg:flex xl:p-14 dark:bg-[#0f131b]">
                <div className="grid-dots welcome-grid absolute inset-0 opacity-70" />
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/5" />

                <div className="relative z-10 flex items-center justify-between gap-4">
                    <Link
                        href={home()}
                        className="group flex items-center gap-2.5"
                    >
                        <span className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 transition-transform duration-500 group-hover:-rotate-6">
                            <AppLogoIcon className="size-4 text-[var(--signal)]" />
                        </span>
                        <span className="flex items-baseline gap-1.5">
                            <span className="text-[15px] font-semibold tracking-[-0.03em]">
                                Meridian
                            </span>
                            <span className="eyebrow text-white/45">
                                Dispatch
                            </span>
                        </span>
                    </Link>
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-1.5 text-[12px] text-white/55 transition-colors hover:text-white"
                    >
                        Back to site
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                </div>

                <div className="relative z-10 my-auto py-12">
                    <p className="eyebrow mb-4 flex items-center gap-2 text-[var(--signal)]">
                        <span className="size-1.5 rounded-full bg-[var(--signal)]" />
                        {eyebrow ?? content.eyebrow}
                    </p>
                    <h2 className="max-w-lg text-[36px] leading-[1.08] font-semibold tracking-[-0.04em] text-balance xl:text-[46px]">
                        {panelTitle ?? content.panelTitle}
                    </h2>
                    <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-white/60">
                        {panelDescription ?? content.panelDescription}
                    </p>

                    <DispatchPreview />
                </div>

                <div className="relative z-10 flex items-center gap-6 border-t border-white/10 pt-6 text-[11px] text-white/45">
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-3.5 text-[var(--signal)]" />
                        Team-scoped access
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Radio className="size-3.5 text-[var(--signal)]" />
                        Live scan ledger
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5 text-[var(--signal)]" />
                        2FA &amp; passkeys
                    </span>
                </div>
            </div>

            <div className="relative flex min-h-svh flex-col border-l border-border bg-background px-6 py-8 sm:px-12 lg:px-14 xl:px-20">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href={home()}
                        className="group flex items-center gap-2.5 lg:hidden"
                    >
                        <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-card transition-transform duration-500 group-hover:-rotate-6">
                            <AppLogoIcon className="size-4 text-[var(--ink)] dark:text-[var(--signal)]" />
                        </span>
                        <span className="flex items-baseline gap-1.5">
                            <span className="text-[15px] font-semibold tracking-[-0.03em] text-[var(--ink)]">
                                Meridian
                            </span>
                            <span className="eyebrow">Dispatch</span>
                        </span>
                    </Link>
                    <span className="eyebrow hidden lg:inline-flex lg:items-center lg:gap-2">
                        <span className="size-1.5 rounded-full bg-[var(--signal)]" />
                        {eyebrow ?? content.eyebrow}
                    </span>
                    <div className="ml-auto flex items-center gap-2">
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
                    </div>
                </div>

                <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
                    <div className="mb-8">
                        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.035em] text-[var(--ink)] dark:text-foreground">
                            {title ?? content.defaultTitle}
                        </h1>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                            {description ?? content.defaultDescription}
                        </p>
                    </div>

                    {children}
                </div>

                <div className="flex items-center justify-between gap-4 text-[11px] text-muted-foreground/80">
                    <span>{name ?? 'Meridian Dispatch'}</span>
                    <Link
                        href={tracking.index()}
                        className="transition-colors hover:text-foreground"
                    >
                        Public tracking
                    </Link>
                </div>
            </div>
        </div>
    );
}
