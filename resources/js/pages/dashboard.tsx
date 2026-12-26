import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CircleDollarSign,
    PackageCheck,
    PackageX,
    RadioTower,
    ReceiptText,
    Truck,
} from 'lucide-react';
import { ComboChart } from '@/components/combo-chart';
import { DonutChart } from '@/components/donut-chart';
import { MetricBento } from '@/components/metric-bento';
import { NumberRoll } from '@/components/number-roll';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import {
    formatDateTime,
    formatMoney,
    formatNumber,
    formatTime,
} from '@/lib/parcels';
import type { ParcelSummary, RouteSummary, SelectOption } from '@/lib/parcels';
import { dashboard } from '@/routes';
import {
    create as createParcel,
    index as parcelsIndex,
} from '@/routes/parcels';
import { index as routesIndex } from '@/routes/routes';

interface FeedRow {
    id: string;
    trackingNumber: string;
    status: string;
    category: string;
    title: string | null;
    location: string | null;
    occurredAt: string;
}

interface DashboardProps {
    metrics: {
        total: number;
        active: number;
        inTransit: number;
        outForDelivery: number;
        deliveredToday: number;
        delivered: number;
        exceptions: number;
        codDue: number;
        onTimeRate: number;
    };
    dailyVolume: { key: string; label: string; title: string; value: number }[];
    statusBreakdown: { id: string; label: string; value: number }[];
    recentActivity: FeedRow[];
    recentParcels: ParcelSummary[];
    activeRoutes: RouteSummary[];
    bentoPeriods: {
        id: string;
        label: string;
        headlineValue: number;
        headlineLabel: string;
        changeLabel: string;
        secondaryStats: [
            {
                label: string;
                value: number;
                suffix?: string;
                decimals?: number;
            },
            {
                label: string;
                value: number;
                suffix?: string;
                decimals?: number;
            },
        ];
        channelShares: [number, number, number, number];
    }[];
    bentoChannels: { id: string; name: string; delta: string }[];
    serviceOptions: SelectOption[];
}

function StatCard({
    label,
    value,
    icon: Icon,
    note,
    decimals,
}: {
    label: string;
    value: number;
    icon: typeof Truck;
    note: string;
    decimals?: number;
}) {
    return (
        <div className="surface flex min-w-0 flex-col justify-between p-4 min-[400px]:p-5">
            <div className="flex items-start justify-between">
                <span className="eyebrow">{label}</span>
                <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon size={15} />
                </span>
            </div>
            <div className="num mt-4 text-[24px] font-bold tracking-[-0.045em] min-[400px]:mt-5 min-[400px]:text-[28px]">
                <NumberRoll
                    value={value}
                    from={0}
                    {...(decimals
                        ? {
                              format: {
                                  minimumFractionDigits: decimals,
                                  maximumFractionDigits: decimals,
                              },
                          }
                        : {})}
                />
            </div>
            <div className="mt-1 text-[11px] leading-snug text-muted-foreground">
                {note}
            </div>
        </div>
    );
}

export default function Dashboard({
    metrics,
    dailyVolume,
    statusBreakdown,
    recentActivity,
    recentParcels,
    activeRoutes,
    bentoPeriods,
    bentoChannels,
}: DashboardProps) {
    const slug = usePage().props.currentTeam?.slug;
    const maxVolume = Math.max(1, ...dailyVolume.map((day) => day.value));
    const donutColors: Record<string, string> = {
        pending: 'var(--chart-4)',
        picked_up: 'var(--chart-5)',
        in_transit: 'var(--chart-2)',
        out_for_delivery: 'var(--chart-3)',
        delivered: 'var(--chart-1)',
        exception: 'var(--destructive)',
        cancelled: 'var(--muted-foreground)',
    };
    const channels = bentoChannels as [
        { id: string; name: string; delta: string },
        { id: string; name: string; delta: string },
        { id: string; name: string; delta: string },
        { id: string; name: string; delta: string },
    ];

    return (
        <div className="scroll-slim min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6">
            <div className="mx-auto max-w-[1320px] min-w-0 space-y-4 min-[400px]:space-y-5">
                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                    <div className="relative min-w-0 overflow-hidden rounded-[18px] bg-[#141B23] p-4 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)] min-[400px]:rounded-[22px] min-[400px]:p-6">
                        <div className="pointer-events-none absolute -top-28 -right-20 size-72 rounded-full bg-[#C8F169]/20 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-40 left-1/3 size-64 rounded-full bg-indigo-500/20 blur-3xl" />
                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <div className="text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">
                                    Parcels in flight
                                </div>
                                <div className="num mt-2 text-[36px] leading-none font-bold tracking-[-0.05em] min-[400px]:text-[42px]">
                                    <NumberRoll
                                        value={metrics.active}
                                        from={0}
                                    />
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C8F169]/15 px-2 py-1 font-semibold text-[#C8F169]">
                                        <ArrowUpRight size={12} />{' '}
                                        {metrics.deliveredToday} delivered today
                                    </span>
                                    <span className="text-white/50">
                                        {metrics.onTimeRate}% on-time across{' '}
                                        {metrics.delivered} completed
                                    </span>
                                </div>
                            </div>
                            <div className="flex w-full shrink-0 flex-col gap-2 min-[360px]:w-auto min-[360px]:flex-row sm:flex-col">
                                <Link
                                    href={
                                        slug ? createParcel(slug) : dashboard()
                                    }
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#C8F169] px-3 py-2 text-[11px] font-semibold text-[#141B23] transition-colors hover:bg-[#d8f88a] min-[360px]:w-auto"
                                >
                                    New parcel <ArrowRight size={13} />
                                </Link>
                                <Link
                                    href={
                                        slug ? parcelsIndex(slug) : dashboard()
                                    }
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 min-[360px]:w-auto"
                                >
                                    All parcels <ArrowRight size={13} />
                                </Link>
                            </div>
                        </div>

                        <div
                            className="relative mt-7 flex h-[86px] items-end gap-1.5"
                            aria-hidden="true"
                        >
                            {dailyVolume.map((day, index) => (
                                <div
                                    key={day.key}
                                    className="flex flex-1 flex-col items-center gap-1.5"
                                >
                                    <div
                                        className={`w-full rounded-t-[3px] transition-all duration-700 ${index === dailyVolume.length - 1 ? 'bg-[#C8F169]' : 'bg-white/18'}`}
                                        style={{
                                            height: `${Math.max(3, (day.value / maxVolume) * 66)}px`,
                                        }}
                                    />
                                    {index % 4 === 3 && (
                                        <span className="text-[8px] text-white/30">
                                            {day.label}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1 xl:grid-rows-3">
                        <StatCard
                            label="Booked parcels"
                            value={metrics.total}
                            icon={ReceiptText}
                            note="Total consignments on file"
                        />
                        <StatCard
                            label="Out for delivery"
                            value={metrics.outForDelivery}
                            icon={Truck}
                            note={`${metrics.inTransit} more in transit`}
                        />
                        <StatCard
                            label="COD to collect"
                            value={metrics.codDue}
                            decimals={2}
                            icon={CircleDollarSign}
                            note="Across all open parcels"
                        />
                    </div>
                </div>

                <MetricBento
                    eyebrow="Performance"
                    heading="A clear read on every window."
                    subheading="Switch the reporting period, inspect parcel status mix and follow the live scan stream."
                    periods={bentoPeriods}
                    channels={channels}
                    channelsTitle="Parcel mix"
                    feedRows={recentActivity.map((event) => ({
                        id: event.id,
                        category: event.category,
                        title: `${event.trackingNumber} · ${event.title ?? event.category}`,
                        meta: event.location ?? 'Scan recorded',
                        value: formatTime(event.occurredAt),
                    }))}
                    feedTitle="Live scans"
                />

                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                    <ComboChart
                        title="Parcel intake"
                        days={dailyVolume}
                        series={['Parcels booked', '7-day average']}
                    />
                    <DonutChart
                        data={statusBreakdown.map((row) => ({
                            ...row,
                            color: donutColors[row.id],
                        }))}
                        title="Status breakdown"
                        description="Every consignment by current stage"
                        centerLabel="Total parcels"
                    />
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                    <div className="surface min-w-0 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div>
                                <div className="eyebrow">Just landed</div>
                                <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                    Recent parcels
                                </h2>
                            </div>
                            <Link
                                href={slug ? parcelsIndex(slug) : dashboard()}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                            >
                                All parcels <ArrowRight size={12} />
                            </Link>
                        </div>
                        {recentParcels.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                                <PackageX className="size-6 text-muted-foreground" />
                                <p className="text-[13px] font-medium">
                                    No parcels yet
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    Create your first consignment to start
                                    tracking scans.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {recentParcels.map((parcel) => (
                                    <Link
                                        key={parcel.id}
                                        href={
                                            slug
                                                ? `/${slug}/parcels/${parcel.id}`
                                                : dashboard()
                                        }
                                        className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-muted/50"
                                    >
                                        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                                            <PackageCheck size={14} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="num truncate text-[12px] font-semibold">
                                                {parcel.trackingNumber}
                                            </div>
                                            <div className="truncate text-[10px] text-muted-foreground">
                                                {parcel.senderCity} →{' '}
                                                {parcel.recipientCity} ·{' '}
                                                {parcel.recipientName}
                                            </div>
                                        </div>
                                        <span className="hidden text-[11px] text-muted-foreground sm:block">
                                            {formatDateTime(parcel.createdAt)}
                                        </span>
                                        <ParcelStatusPill
                                            label={parcel.statusLabel}
                                            tone={parcel.statusTone}
                                        />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="surface min-w-0 overflow-hidden">
                        <div className="flex items-center justify-between border-b border-border px-5 py-4">
                            <div>
                                <div className="eyebrow">On the road</div>
                                <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                    Active routes
                                </h2>
                            </div>
                            <Link
                                href={slug ? routesIndex(slug) : dashboard()}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                            >
                                All routes <ArrowRight size={12} />
                            </Link>
                        </div>
                        {activeRoutes.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                                <RadioTower className="size-6 text-muted-foreground" />
                                <p className="text-[13px] font-medium">
                                    No active routes
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    Dispatch a planned route to put it on the
                                    road.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {activeRoutes.map((route) => (
                                    <Link
                                        key={route.id}
                                        href={
                                            slug
                                                ? `/${slug}/routes/${route.id}`
                                                : dashboard()
                                        }
                                        className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50"
                                    >
                                        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                                            <Truck size={14} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="num truncate text-[12px] font-semibold">
                                                {route.code}
                                            </div>
                                            <div className="truncate text-[10px] text-muted-foreground">
                                                {route.origin} →{' '}
                                                {route.destination} ·{' '}
                                                {formatNumber(
                                                    route.parcelCount,
                                                )}{' '}
                                                parcels
                                            </div>
                                        </div>
                                        <ParcelStatusPill
                                            label={route.statusLabel}
                                            tone={route.statusTone}
                                        />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-[11px] text-muted-foreground">
                    <span>
                        {formatMoney(metrics.codDue)} COD outstanding ·{' '}
                        {metrics.exceptions} exceptions requiring attention
                    </span>
                    <Link
                        href="/track"
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                        Open customer tracking <ArrowRight size={12} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
