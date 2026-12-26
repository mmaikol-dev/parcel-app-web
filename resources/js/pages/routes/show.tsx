import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Play, Printer, Truck } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/data-table';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import { PageHeader } from '@/components/page-header';
import { Progress } from '@/components/progress';
import { StatusButton } from '@/components/status-button';
import {
    formatDate,
    formatDateTime,
    formatNumber,
    type ParcelSummary,
    type RouteSummary,
} from '@/lib/parcels';
import { dashboard } from '@/routes';
import {
    complete as completeRoute,
    dispatch as dispatchRoute,
    index as routesIndex,
} from '@/routes/routes';

interface ShowRouteProps {
    route: RouteSummary & { progress: number; parcels: ParcelSummary[] };
}

export default function ShowRoute({ route }: ShowRouteProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    const columns: DataTableColumn<ParcelSummary>[] = [
        {
            key: 'trackingNumber',
            header: 'Tracking',
            width: 'minmax(0,1.2fr)',
            sortable: true,
            searchable: true,
            card: 'title',
            cell: (row) => (
                <Link
                    href={`/${slug}/parcels/${row.id}`}
                    className="num font-semibold hover:text-primary hover:underline"
                >
                    {row.trackingNumber}
                </Link>
            ),
        },
        {
            key: 'recipientName',
            header: 'Recipient',
            width: 'minmax(0,1.5fr)',
            sortable: true,
            searchable: true,
            card: 'subtitle',
            cell: (row) => (
                <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium">
                        {row.recipientName}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">
                        {row.recipientAddress}, {row.recipientCity}
                    </div>
                </div>
            ),
        },
        {
            key: 'currentLocation',
            header: 'Last scan',
            width: '140px',
            cell: (row) => (
                <span className="text-[11px] text-muted-foreground">
                    {row.currentLocation ?? '—'}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            width: '145px',
            sortable: true,
            card: 'trailing',
            cell: (row) => (
                <ParcelStatusPill
                    label={row.statusLabel}
                    tone={row.statusTone}
                />
            ),
        },
        {
            key: 'estimatedDeliveryAt',
            header: 'ETA',
            width: '115px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[11px] text-muted-foreground">
                    {formatDate(row.estimatedDeliveryAt)}
                </span>
            ),
        },
    ];

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-5">
                <PageHeader
                    title={route.code}
                    description={`${route.origin} → ${route.destination} · ${route.name}`}
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                        { label: 'Routes', href: routesIndex(slug).url },
                    ]}
                    linkAs={Link}
                    badge={
                        <ParcelStatusPill
                            label={route.statusLabel}
                            tone={route.statusTone}
                            size="md"
                        />
                    }
                    meta={
                        <span className="text-[11px] text-muted-foreground">
                            {route.courierName ?? 'Unassigned courier'} ·{' '}
                            {route.vehicle ?? 'Vehicle not set'} · Departure{' '}
                            {formatDateTime(route.departureAt)}
                        </span>
                    }
                    actions={[
                        {
                            id: 'print',
                            label: 'Print manifest',
                            icon: <Printer size={14} />,
                            onAction: () => window.print(),
                        },
                    ]}
                />

                {(route.status === 'planned' ||
                    route.status === 'dispatched') && (
                    <div className="surface flex flex-wrap items-center justify-between gap-3 px-5 py-3 print:hidden">
                        <div className="text-[12px] text-muted-foreground">
                            {route.status === 'planned'
                                ? 'This route is still in planning. Dispatch it when the vehicle is loaded.'
                                : 'This route is on the road. Close it out once every stop is complete.'}
                        </div>
                        {route.status === 'planned' ? (
                            <Form
                                action={dispatchRoute([slug, route.id])}
                                method="post"
                            >
                                {({ processing }) => (
                                    <StatusButton
                                        type="submit"
                                        disabled={processing}
                                        status={processing ? 'pending' : 'idle'}
                                        labels={{
                                            idle: 'Dispatch route',
                                            pending: 'Dispatching…',
                                            success: 'Dispatched',
                                        }}
                                        icon={<Play size={14} />}
                                    />
                                )}
                            </Form>
                        ) : (
                            <Form
                                action={completeRoute([slug, route.id])}
                                method="post"
                            >
                                {({ processing }) => (
                                    <StatusButton
                                        type="submit"
                                        disabled={processing}
                                        status={processing ? 'pending' : 'idle'}
                                        labels={{
                                            idle: 'Complete route',
                                            pending: 'Closing…',
                                            success: 'Completed',
                                        }}
                                        icon={<CheckCircle2 size={14} />}
                                    />
                                )}
                            </Form>
                        )}
                    </div>
                )}

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                    <div className="relative overflow-hidden rounded-[22px] bg-[#141B23] p-6 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)] print:hidden">
                        <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[#C8F169]/20 blur-3xl" />
                        <div className="relative flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">
                                    Manifest progress
                                </div>
                                <div className="num mt-2 text-[42px] leading-none font-bold tracking-[-0.05em]">
                                    {route.progress}%
                                </div>
                                <div className="mt-3 text-[12px] text-white/55">
                                    {formatNumber(route.deliveredCount)} of{' '}
                                    {formatNumber(route.parcelCount)} parcels
                                    delivered
                                </div>
                            </div>
                            <div className="grid size-11 place-items-center rounded-2xl bg-white/10 text-[#C8F169]">
                                <Truck size={20} />
                            </div>
                        </div>
                        <div className="relative mt-6">
                            <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-[#C8F169] transition-all duration-700"
                                    style={{ width: `${route.progress}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="surface flex flex-col justify-between p-5">
                        <div>
                            <div className="eyebrow">Route summary</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Assignment &amp; timing
                            </h2>
                        </div>
                        <div className="mt-4 space-y-2">
                            <Progress
                                value={route.progress}
                                label="Deliveries completed"
                            />
                            <div className="flex items-baseline justify-between border-b border-border/70 py-2">
                                <span className="eyebrow">Courier</span>
                                <span className="text-[12px] font-medium">
                                    {route.courierName ?? 'Unassigned'}
                                </span>
                            </div>
                            <div className="flex items-baseline justify-between border-b border-border/70 py-2">
                                <span className="eyebrow">Vehicle</span>
                                <span className="text-[12px] font-medium">
                                    {route.vehicle ?? '—'}
                                </span>
                            </div>
                            <div className="flex items-baseline justify-between border-b border-border/70 py-2">
                                <span className="eyebrow">Departure</span>
                                <span className="num text-[12px] font-medium">
                                    {formatDateTime(route.departureAt)}
                                </span>
                            </div>
                            <div className="flex items-baseline justify-between py-2">
                                <span className="eyebrow">Completed</span>
                                <span className="num text-[12px] font-medium">
                                    {formatDateTime(route.completedAt)}
                                </span>
                            </div>
                        </div>
                        {route.notes && (
                            <p className="mt-3 rounded-xl border border-border bg-background/60 p-3 text-[11px] text-muted-foreground">
                                {route.notes}
                            </p>
                        )}
                    </div>
                </div>

                <section className="surface overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-4">
                        <div>
                            <div className="eyebrow">Loaded consignments</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Manifest ({route.parcels.length})
                            </h2>
                        </div>
                        <Link
                            href={`/${slug}/parcels/create?route_id=${route.id}`}
                            className="text-[11px] font-semibold text-primary hover:underline"
                        >
                            Add parcel
                        </Link>
                    </div>
                    {route.parcels.length === 0 ? (
                        <div className="px-5 py-10 text-center text-[12px] text-muted-foreground">
                            No parcels are assigned to this route yet.
                        </div>
                    ) : (
                        <DataTable
                            rows={route.parcels}
                            columns={columns}
                            getRowId={(row) => String(row.id)}
                            rowLabel={(row) => row.trackingNumber}
                            noun={['parcel', 'parcels']}
                            searchable
                            searchPlaceholder="Search manifest…"
                            label="Route manifest"
                        />
                    )}
                </section>

                <div className="pb-2 print:hidden">
                    <Link
                        href={routesIndex(slug)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft size={14} /> Back to routes
                    </Link>
                </div>
            </div>
        </div>
    );
}
