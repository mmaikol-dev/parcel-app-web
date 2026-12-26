import { Link, router, usePage } from '@inertiajs/react';
import { PackagePlus, Plus, ScanLine } from 'lucide-react';
import { useScanner } from '@/components/parcel-scanner';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/badge';
import { DataTable, type DataTableColumn } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import {
    FilterBar,
    matchFilters,
    type Filter,
    type FilterField,
} from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import {
    formatDate,
    formatMoney,
    type CourierOption,
    type ParcelSummary,
    type SelectOption,
} from '@/lib/parcels';
import { dashboard } from '@/routes';
import { create as createParcel } from '@/routes/parcels';

interface ParcelsIndexProps {
    parcels: ParcelSummary[];
    total: number;
    filters: { q: string; status: string; service: string; courier: string };
    statusCounts: Record<string, number>;
    statusOptions: SelectOption[];
    serviceOptions: SelectOption[];
    couriers: CourierOption[];
}

export default function ParcelsIndex({
    parcels,
    total,
    filters,
    statusCounts,
    statusOptions,
    serviceOptions,
    couriers,
}: ParcelsIndexProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const { openScanner } = useScanner();
    const [activeFilters, setActiveFilters] = useState<Filter[]>(() => {
        const initial: Filter[] = [];
        if (filters.status) {
            initial.push({
                id: 'status',
                field: 'status',
                op: 'is',
                values: [filters.status],
            });
        }
        if (filters.service) {
            initial.push({
                id: 'service',
                field: 'service',
                op: 'is',
                values: [filters.service],
            });
        }
        if (filters.q) {
            initial.push({
                id: 'q',
                field: 'q',
                op: 'contains',
                text: filters.q,
            });
        }
        return initial;
    });

    const fields: FilterField<ParcelSummary>[] = [
        {
            id: 'q',
            label: 'Search',
            type: 'text',
            get: (row) => [
                row.trackingNumber,
                row.recipientName,
                row.senderCity,
                row.recipientCity,
            ],
        },
        {
            id: 'status',
            label: 'Status',
            type: 'option',
            options: statusOptions.map((option) => ({
                value: option.value,
                label: option.label,
            })),
        },
        {
            id: 'service',
            label: 'Service',
            type: 'option',
            options: serviceOptions.map((option) => ({
                value: option.value,
                label: option.label,
            })),
            get: (row) => row.serviceLevel,
        },
        {
            id: 'courier',
            label: 'Courier',
            type: 'option',
            options: couriers.map((courier) => ({
                value: String(courier.id),
                label: courier.name,
            })),
            get: (row) => (row.courierId ? String(row.courierId) : null),
        },
    ];

    const filtered = useMemo(
        () => matchFilters(parcels, activeFilters, fields),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [parcels, activeFilters],
    );

    const columns: DataTableColumn<ParcelSummary>[] = [
        {
            key: 'trackingNumber',
            header: 'Tracking',
            width: 'minmax(0,1.3fr)',
            sortable: true,
            searchable: true,
            card: 'title',
            cell: (row) => (
                <Link
                    href={`/${slug}/parcels/${row.id}`}
                    className="num font-semibold text-foreground hover:text-primary hover:underline"
                >
                    {row.trackingNumber}
                </Link>
            ),
        },
        {
            key: 'recipientName',
            header: 'Destination',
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
                        {row.senderCity} → {row.recipientCity}
                    </div>
                </div>
            ),
        },
        {
            key: 'serviceLabel',
            header: 'Service',
            width: '110px',
            sortable: true,
            card: 'subtitle',
            cell: (row) => (
                <span className="text-[11px] font-medium text-muted-foreground">
                    {row.serviceLabel}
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
            key: 'courierName',
            header: 'Courier',
            width: '130px',
            sortable: true,
            cell: (row) => (
                <span className="truncate text-[11px] text-muted-foreground">
                    {row.courierName ?? 'Unassigned'}
                </span>
            ),
        },
        {
            key: 'estimatedDeliveryAt',
            header: 'ETA',
            width: '115px',
            sortable: true,
            align: 'right',
            value: (row) => row.estimatedDeliveryAt,
            cell: (row) => (
                <span className="num text-[11px] text-muted-foreground">
                    {formatDate(row.estimatedDeliveryAt)}
                </span>
            ),
        },
        {
            key: 'codAmount',
            header: 'COD',
            width: '90px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[11px] font-semibold">
                    {formatMoney(row.codAmount)}
                </span>
            ),
        },
    ];

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-4">
                <PageHeader
                    title="Parcels"
                    description="Every consignment, its scans, and the route carrying it."
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                    ]}
                    linkAs={Link}
                    badge={<Badge tone="neutral" count={total} />}
                    actions={[
                        {
                            id: 'scan-parcel',
                            label: 'Scan',
                            icon: <ScanLine size={14} />,
                            onAction: () => openScanner(),
                        },
                        {
                            id: 'new-parcel',
                            label: 'New parcel',
                            primary: true,
                            icon: <Plus size={14} />,
                            onAction: () =>
                                router.visit(createParcel(slug).url),
                        },
                    ]}
                />

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveFilters([])}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                            activeFilters.length === 0
                                ? 'bg-ink text-background'
                                : 'surface text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        All {total}
                    </button>
                    {statusOptions.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                                setActiveFilters([
                                    {
                                        id: option.value,
                                        field: 'status',
                                        op: 'is',
                                        values: [option.value],
                                    },
                                ])
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                                activeFilters.some(
                                    (filter) =>
                                        filter.op === 'is' &&
                                        filter.field === 'status' &&
                                        filter.values[0] === option.value,
                                )
                                    ? 'bg-ink text-background'
                                    : 'surface text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {option.label}
                            <span className="num opacity-60">
                                {statusCounts[option.value] ?? 0}
                            </span>
                        </button>
                    ))}
                </div>

                <FilterBar
                    fields={fields}
                    value={activeFilters}
                    onValueChange={setActiveFilters}
                    count={filtered.length}
                    total={parcels.length}
                    noun={['parcel', 'parcels']}
                    label="Filter parcels"
                />

                {parcels.length === 0 ? (
                    <EmptyState
                        scene="inbox"
                        title="No parcels booked yet"
                        description="Create your first consignment to generate a tracking number and shipping label."
                        action={{
                            label: 'Create parcel',
                            icon: <PackagePlus size={15} />,
                            onAction: () =>
                                router.visit(createParcel(slug).url),
                        }}
                    />
                ) : (
                    <DataTable
                        rows={filtered}
                        columns={columns}
                        getRowId={(row) => String(row.id)}
                        rowLabel={(row) => row.trackingNumber}
                        noun={['parcel', 'parcels']}
                        searchable
                        searchPlaceholder="Search tracking, recipient, city…"
                        defaultSort={{
                            key: 'estimatedDeliveryAt',
                            dir: 'desc',
                        }}
                        label="Parcels"
                    />
                )}
            </div>
        </div>
    );
}
