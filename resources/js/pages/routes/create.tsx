import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Route as RouteIcon } from 'lucide-react';
import { FormField, FormSelect } from '@/components/form-field';
import { PageHeader } from '@/components/page-header';
import { StatusButton } from '@/components/status-button';
import type { CourierOption } from '@/lib/parcels';
import { dashboard } from '@/routes';
import { index as routesIndex, store as storeRoute } from '@/routes/routes';

interface CreateRouteProps {
    couriers: CourierOption[];
    suggestedCode: string;
    defaultDepartureAt: string;
}

function toLocalInput(iso: string): string {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CreateRoute({
    couriers,
    suggestedCode,
    defaultDepartureAt,
}: CreateRouteProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[820px] space-y-5">
                <PageHeader
                    title="New delivery route"
                    description="Plan a corridor, assign a courier and load parcels onto the manifest."
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                        { label: 'Routes', href: routesIndex(slug).url },
                    ]}
                    linkAs={Link}
                />

                <Form
                    action={storeRoute(slug)}
                    method="post"
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <section className="surface p-5">
                                <div className="eyebrow">01 · Corridor</div>
                                <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                    Route details
                                </h2>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    <FormField
                                        name="code"
                                        label="Route code"
                                        required
                                        defaultValue={suggestedCode}
                                        error={errors.code}
                                    />
                                    <FormField
                                        name="name"
                                        label="Route name"
                                        required
                                        placeholder="Austin to Dallas express"
                                        error={errors.name}
                                    />
                                    <FormField
                                        name="origin"
                                        label="Origin"
                                        required
                                        error={errors.origin}
                                    />
                                    <FormField
                                        name="destination"
                                        label="Destination"
                                        required
                                        error={errors.destination}
                                    />
                                    <FormField
                                        name="vehicle"
                                        label="Vehicle"
                                        placeholder="Van 01"
                                        error={errors.vehicle}
                                    />
                                    <FormSelect
                                        name="courier_id"
                                        label="Assigned courier"
                                        options={couriers.map((courier) => ({
                                            value: courier.id,
                                            label: courier.name,
                                        }))}
                                        placeholder="Unassigned"
                                        error={errors.courier_id}
                                    />
                                    <FormField
                                        name="departure_at"
                                        label="Scheduled departure"
                                        type="datetime-local"
                                        defaultValue={toLocalInput(
                                            defaultDepartureAt,
                                        )}
                                        error={errors.departure_at}
                                    />
                                    <FormField
                                        name="notes"
                                        label="Driver notes"
                                        placeholder="Loading order, delivery window…"
                                        className="sm:col-span-2"
                                        error={errors.notes}
                                    />
                                </div>
                            </section>

                            <div className="flex items-center justify-between gap-3 pb-4">
                                <Link
                                    href={routesIndex(slug)}
                                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                                >
                                    <ArrowLeft size={14} /> Back to routes
                                </Link>
                                <StatusButton
                                    type="submit"
                                    disabled={processing}
                                    status={processing ? 'pending' : 'idle'}
                                    labels={{
                                        idle: 'Plan route',
                                        pending: 'Saving…',
                                        success: 'Planned',
                                    }}
                                    icon={<RouteIcon size={15} />}
                                />
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}
