import { Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Plus, Route as RouteIcon, Truck } from 'lucide-react';
import { Badge } from '@/components/badge';
import { DataTable, type DataTableColumn } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import { Progress } from '@/components/progress';
import { formatDate, formatNumber, type RouteSummary } from '@/lib/parcels';
import { dashboard } from '@/routes';
import { create as createRoute } from '@/routes/routes';

interface RoutesIndexProps {
    routes: RouteSummary[];
    stats: {
        total: number;
        dispatched: number;
        planned: number;
        parcels: number;
    };
}

export default function RoutesIndex({ routes, stats }: RoutesIndexProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    const columns: DataTableColumn<RouteSummary>[] = [
        {
            key: 'code',
            header: 'Route',
            width: 'minmax(0,1.3fr)',
            sortable: true,
            searchable: true,
            card: 'title',
            cell: (row) => (
                <Link
                    href={`/${slug}/routes/${row.id}`}
                    className="num font-semibold hover:text-primary hover:underline"
                >
                    {row.code}
                </Link>
            ),
        },
        {
            key: 'name',
            header: 'Corridor',
            width: 'minmax(0,1.7fr)',
            sortable: true,
            searchable: true,
            card: 'subtitle',
            cell: (row) => (
                <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium">
                        {row.name}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">
                        {row.origin} → {row.destination}
                        {row.vehicle ? ` · ${row.vehicle}` : ''}
                    </div>
                </div>
            ),
        },
        {
            key: 'courierName',
            header: 'Courier',
            width: '130px',
            sortable: true,
            cell: (row) => (
                <span className="text-[11px] text-muted-foreground">
                    {row.courierName ?? 'Unassigned'}
                </span>
            ),
        },
        {
            key: 'parcelCount',
            header: 'Manifest',
            width: '130px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[12px] font-semibold">
                    {formatNumber(row.deliveredCount)}/
                    {formatNumber(row.parcelCount)}
                </span>
            ),
        },
        {
            key: 'departureAt',
            header: 'Departure',
            width: '115px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[11px] text-muted-foreground">
                    {formatDate(row.departureAt)}
                </span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            width: '130px',
            sortable: true,
            card: 'trailing',
            cell: (row) => (
                <ParcelStatusPill
                    label={row.statusLabel}
                    tone={row.statusTone}
                />
            ),
        },
    ];

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-5">
                <PageHeader
                    title="Delivery routes"
                    description="Manifests, vehicles and the parcels moving on each corridor."
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                    ]}
                    linkAs={Link}
                    badge={<Badge tone="neutral" count={stats.total} />}
                    actions={[
                        {
                            id: 'new-route',
                            label: 'New route',
                            primary: true,
                            icon: <Plus size={14} />,
                            onAction: () => router.visit(createRoute(slug).url),
                        },
                    ]}
                />

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                    <div className="relative overflow-hidden rounded-[22px] bg-[#141B23] p-6 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)]">
                        <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-[#C8F169]/20 blur-3xl" />
                        <div className="relative flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">
                                    Parcels on manifests
                                </div>
                                <div className="num mt-2 text-[42px] leading-none font-bold tracking-[-0.05em]">
                                    {stats.parcels}
                                </div>
                                <div className="mt-3 flex items-center gap-2 text-[12px] text-white/55">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C8F169]/15 px-2 py-1 font-semibold text-[#C8F169]">
                                        <Truck size={12} /> {stats.dispatched}{' '}
                                        dispatched
                                    </span>
                                    <span>
                                        {stats.planned} planned departures
                                    </span>
                                </div>
                            </div>
                            <div className="grid size-11 place-items-center rounded-2xl bg-white/10 text-[#C8F169]">
                                <RouteIcon size={20} />
                            </div>
                        </div>
                    </div>

                    <div className="surface flex flex-col justify-between p-5">
                        <div>
                            <div className="eyebrow">Fleet readiness</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Route completion
                            </h2>
                        </div>
                        <div className="mt-4">
                            <Progress
                                value={
                                    stats.total > 0
                                        ? Math.round(
                                              ((stats.total - stats.planned) /
                                                  stats.total) *
                                                  100,
                                          )
                                        : 0
                                }
                                label="Routes out of planning"
                            />
                        </div>
                        <Link
                            href={createRoute(slug)}
                            className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                        >
                            Plan another route <ArrowRight size={12} />
                        </Link>
                    </div>
                </div>

                {routes.length === 0 ? (
                    <EmptyState
                        scene="inbox"
                        title="No routes planned yet"
                        description="Build a delivery corridor and assign parcels to its manifest."
                        action={{
                            label: 'Create route',
                            icon: <Plus size={15} />,
                            onAction: () => router.visit(createRoute(slug).url),
                        }}
                    />
                ) : (
                    <DataTable
                        rows={routes}
                        columns={columns}
                        getRowId={(row) => String(row.id)}
                        rowLabel={(row) => row.code}
                        noun={['route', 'routes']}
                        searchable
                        searchPlaceholder="Search route code, corridor, courier…"
                        label="Delivery routes"
                        renderDetail={(row) => (
                            <div className="space-y-2 p-4 text-[12px]">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold">
                                        {row.name}
                                    </span>
                                    <Link
                                        href={`/${slug}/routes/${row.id}`}
                                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                                    >
                                        Open manifest <ArrowRight size={12} />
                                    </Link>
                                </div>
                                <Progress
                                    value={
                                        row.parcelCount && row.parcelCount > 0
                                            ? Math.round(
                                                  ((row.deliveredCount ?? 0) /
                                                      row.parcelCount) *
                                                      100,
                                              )
                                            : 0
                                    }
                                    label={`${row.deliveredCount ?? 0} of ${row.parcelCount ?? 0} parcels delivered`}
                                />
                                {row.notes && (
                                    <p className="text-muted-foreground">
                                        {row.notes}
                                    </p>
                                )}
                            </div>
                        )}
                    />
                )}
            </div>
        </div>
    );
}
