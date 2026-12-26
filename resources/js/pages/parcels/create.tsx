import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, PackagePlus } from 'lucide-react';
import { FormField, FormSelect } from '@/components/form-field';
import { PageHeader } from '@/components/page-header';
import { StatusButton } from '@/components/status-button';
import type { CourierOption, RouteOption, SelectOption } from '@/lib/parcels';
import { dashboard } from '@/routes';
import { index as parcelsIndex, store as storeParcel } from '@/routes/parcels';

interface CreateParcelProps {
    serviceOptions: SelectOption[];
    couriers: CourierOption[];
    routes: RouteOption[];
    defaultDeliveryAt: string;
}

function toLocalInput(iso: string): string {
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function CreateParcel({
    serviceOptions,
    couriers,
    routes,
    defaultDeliveryAt,
}: CreateParcelProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1000px] space-y-5">
                <PageHeader
                    title="New parcel"
                    description="Book a consignment, generate a tracking number and print the label."
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                        { label: 'Parcels', href: parcelsIndex(slug).url },
                    ]}
                    linkAs={Link}
                />

                <Form
                    action={storeParcel(slug)}
                    method="post"
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <section className="surface p-5">
                                <div className="eyebrow">
                                    01 · Service &amp; contents
                                </div>
                                <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                    Shipment details
                                </h2>
                                <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                                    <FormSelect
                                        name="service_level"
                                        label="Service level"
                                        required
                                        defaultValue="express"
                                        options={serviceOptions.map(
                                            (option) => ({
                                                value: option.value,
                                                label: option.label,
                                            }),
                                        )}
                                        error={errors.service_level}
                                    />
                                    <FormField
                                        name="description"
                                        label="Contents"
                                        placeholder="Electronics, documents…"
                                        error={errors.description}
                                    />
                                    <FormField
                                        name="weight_kg"
                                        label="Weight (kg)"
                                        type="number"
                                        step="0.01"
                                        placeholder="2.50"
                                        error={errors.weight_kg}
                                    />
                                    <FormField
                                        name="cod_amount"
                                        label="COD amount"
                                        type="number"
                                        step="0.01"
                                        defaultValue="0"
                                        error={errors.cod_amount}
                                    />
                                    <FormField
                                        name="length_cm"
                                        label="Length (cm)"
                                        type="number"
                                        step="0.1"
                                        error={errors.length_cm}
                                    />
                                    <FormField
                                        name="width_cm"
                                        label="Width (cm)"
                                        type="number"
                                        step="0.1"
                                        error={errors.width_cm}
                                    />
                                    <FormField
                                        name="height_cm"
                                        label="Height (cm)"
                                        type="number"
                                        step="0.1"
                                        error={errors.height_cm}
                                    />
                                    <FormField
                                        name="declared_value"
                                        label="Declared value"
                                        type="number"
                                        step="0.01"
                                        error={errors.declared_value}
                                    />
                                </div>
                            </section>

                            <div className="grid gap-4 lg:grid-cols-2">
                                <section className="surface p-5">
                                    <div className="eyebrow">02 · Origin</div>
                                    <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                        Sender
                                    </h2>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <FormField
                                            name="sender_name"
                                            label="Full name"
                                            required
                                            error={errors.sender_name}
                                        />
                                        <FormField
                                            name="sender_phone"
                                            label="Phone"
                                            required
                                            error={errors.sender_phone}
                                        />
                                        <FormField
                                            name="sender_email"
                                            label="Email"
                                            type="email"
                                            error={errors.sender_email}
                                        />
                                        <FormField
                                            name="sender_city"
                                            label="City"
                                            required
                                            error={errors.sender_city}
                                        />
                                        <FormField
                                            name="sender_address"
                                            label="Street address"
                                            required
                                            className="col-span-2"
                                            error={errors.sender_address}
                                        />
                                        <FormField
                                            name="sender_postal_code"
                                            label="Postal code"
                                            error={errors.sender_postal_code}
                                        />
                                    </div>
                                </section>

                                <section className="surface p-5">
                                    <div className="eyebrow">
                                        03 · Destination
                                    </div>
                                    <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                        Recipient
                                    </h2>
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <FormField
                                            name="recipient_name"
                                            label="Full name"
                                            required
                                            error={errors.recipient_name}
                                        />
                                        <FormField
                                            name="recipient_phone"
                                            label="Phone"
                                            required
                                            error={errors.recipient_phone}
                                        />
                                        <FormField
                                            name="recipient_email"
                                            label="Email"
                                            type="email"
                                            error={errors.recipient_email}
                                        />
                                        <FormField
                                            name="recipient_city"
                                            label="City"
                                            required
                                            error={errors.recipient_city}
                                        />
                                        <FormField
                                            name="recipient_address"
                                            label="Street address"
                                            required
                                            className="col-span-2"
                                            error={errors.recipient_address}
                                        />
                                        <FormField
                                            name="recipient_postal_code"
                                            label="Postal code"
                                            error={errors.recipient_postal_code}
                                        />
                                    </div>
                                </section>
                            </div>

                            <section className="surface p-5">
                                <div className="eyebrow">04 · Dispatch</div>
                                <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                    Assignment &amp; delivery window
                                </h2>
                                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                    <FormSelect
                                        name="courier_id"
                                        label="Courier"
                                        options={couriers.map((courier) => ({
                                            value: courier.id,
                                            label: courier.name,
                                        }))}
                                        placeholder="Unassigned"
                                        error={errors.courier_id}
                                    />
                                    <FormSelect
                                        name="route_id"
                                        label="Delivery route"
                                        options={routes.map((route) => ({
                                            value: route.id,
                                            label: `${route.code} · ${route.name}`,
                                        }))}
                                        placeholder="No route"
                                        error={errors.route_id}
                                    />
                                    <FormField
                                        name="estimated_delivery_at"
                                        label="Estimated delivery"
                                        type="datetime-local"
                                        defaultValue={toLocalInput(
                                            defaultDeliveryAt,
                                        )}
                                        error={errors.estimated_delivery_at}
                                    />
                                    <FormField
                                        name="notes"
                                        label="Handling notes"
                                        placeholder="Leave with reception…"
                                        className="col-span-2 sm:col-span-3"
                                        error={errors.notes}
                                    />
                                </div>
                            </section>

                            <div className="flex items-center justify-between gap-3 pb-4">
                                <Link
                                    href={parcelsIndex(slug)}
                                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                                >
                                    <ArrowLeft size={14} /> Back to parcels
                                </Link>
                                <StatusButton
                                    type="submit"
                                    disabled={processing}
                                    status={processing ? 'pending' : 'idle'}
                                    labels={{
                                        idle: 'Create parcel',
                                        pending: 'Booking…',
                                        success: 'Booked',
                                    }}
                                    icon={<PackagePlus size={15} />}
                                />
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
}
