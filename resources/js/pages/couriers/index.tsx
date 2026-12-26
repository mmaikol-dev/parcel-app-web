import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Bike,
    CircleDollarSign,
    PackageCheck,
    TriangleAlert,
    UserRound,
} from 'lucide-react';
import { Badge } from '@/components/badge';
import { DataTable, type DataTableColumn } from '@/components/data-table';
import { NumberRoll } from '@/components/number-roll';
import { PageHeader } from '@/components/page-header';
import { formatNumber } from '@/lib/parcels';
import { dashboard } from '@/routes';
import { index as parcelsIndex } from '@/routes/parcels';

interface CourierRow {
    id: number;
    name: string;
    email: string;
    role: string;
    roleLabel: string;
    assigned: number;
    active: number;
    delivered: number;
    exceptions: number;
    routes: number;
    completedRoutes: number;
}

interface CouriersIndexProps {
    couriers: CourierRow[];
    stats: {
        total: number;
        activeLoad: number;
        delivered: number;
        exceptions: number;
    };
}

function WorkloadCard({
    label,
    value,
    icon: Icon,
    note,
}: {
    label: string;
    value: number;
    icon: typeof Bike;
    note: string;
}) {
    return (
        <div className="surface flex flex-col justify-between p-5">
            <div className="flex items-start justify-between">
                <span className="eyebrow">{label}</span>
                <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon size={15} />
                </span>
            </div>
            <div className="num mt-5 text-[28px] font-bold tracking-[-0.045em]">
                <NumberRoll value={value} from={0} />
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">{note}</div>
        </div>
    );
}

export default function CouriersIndex({ couriers, stats }: CouriersIndexProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    const columns: DataTableColumn<CourierRow>[] = [
        {
            key: 'name',
            header: 'Courier',
            width: 'minmax(0,1.6fr)',
            sortable: true,
            searchable: true,
            card: 'title',
            cell: (row) => (
                <div className="flex items-center gap-3">
                    <div className="grid size-8 shrink-0 place-items-center rounded-full bg-[#141B23] text-[11px] font-bold text-[#C8F169]">
                        {row.name
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <div className="truncate text-[12px] font-semibold">
                            {row.name}
                        </div>
                        <div className="truncate text-[10px] text-muted-foreground">
                            {row.email}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            key: 'roleLabel',
            header: 'Team role',
            width: '110px',
            cell: (row) => (
                <span className="text-[11px] text-muted-foreground">
                    {row.roleLabel}
                </span>
            ),
        },
        {
            key: 'active',
            header: 'Active load',
            width: '120px',
            sortable: true,
            align: 'right',
            card: 'trailing',
            cell: (row) => (
                <span className="num text-[12px] font-bold">
                    {formatNumber(row.active)}
                </span>
            ),
        },
        {
            key: 'assigned',
            header: 'Assigned',
            width: '110px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[12px] text-muted-foreground">
                    {formatNumber(row.assigned)}
                </span>
            ),
        },
        {
            key: 'delivered',
            header: 'Delivered',
            width: '110px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatNumber(row.delivered)}
                </span>
            ),
        },
        {
            key: 'exceptions',
            header: 'Exceptions',
            width: '110px',
            sortable: true,
            align: 'right',
            cell: (row) =>
                row.exceptions > 0 ? (
                    <Badge tone="danger" count={row.exceptions} />
                ) : (
                    <span className="num text-[11px] text-muted-foreground">
                        0
                    </span>
                ),
        },
        {
            key: 'routes',
            header: 'Routes',
            width: '100px',
            sortable: true,
            align: 'right',
            cell: (row) => (
                <span className="num text-[11px] text-muted-foreground">
                    {row.completedRoutes}/{row.routes}
                </span>
            ),
        },
    ];

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-5">
                <PageHeader
                    title="Couriers"
                    description="Team members, their active workload and completed delivery runs."
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                    ]}
                    linkAs={Link}
                    badge={<Badge tone="neutral" count={stats.total} />}
                />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <WorkloadCard
                        label="Team members"
                        value={stats.total}
                        icon={UserRound}
                        note="Available for assignment"
                    />
                    <WorkloadCard
                        label="Active parcels"
                        value={stats.activeLoad}
                        icon={Bike}
                        note="Currently on a courier's load"
                    />
                    <WorkloadCard
                        label="Delivered"
                        value={stats.delivered}
                        icon={PackageCheck}
                        note="Completed by the team"
                    />
                    <WorkloadCard
                        label="Exceptions"
                        value={stats.exceptions}
                        icon={TriangleAlert}
                        note="Need dispatcher attention"
                    />
                </div>

                <section className="surface overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-4">
                        <div>
                            <div className="eyebrow">Workload board</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Courier assignments
                            </h2>
                        </div>
                        <Link
                            href={parcelsIndex(slug)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                        >
                            Manage parcels <ArrowRight size={12} />
                        </Link>
                    </div>
                    <DataTable
                        rows={couriers}
                        columns={columns}
                        getRowId={(row) => String(row.id)}
                        rowLabel={(row) => row.name}
                        noun={['courier', 'couriers']}
                        searchable
                        searchPlaceholder="Search couriers…"
                        defaultSort={{ key: 'active', dir: 'desc' }}
                        label="Courier workload"
                    />
                </section>

                <div className="flex items-center gap-2 px-1 pb-2 text-[11px] text-muted-foreground">
                    <CircleDollarSign size={12} />
                    Assign a courier from any parcel's detail page or when
                    creating a new consignment.
                </div>
            </div>
        </div>
    );
}
