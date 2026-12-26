import { Form, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CircleAlert,
    MapPin,
    MessageCircle,
    Printer,
    ScanLine,
    Smartphone,
    Truck,
    UserRound,
    XCircle,
} from 'lucide-react';
import { Badge } from '@/components/badge';
import { useScanner } from '@/components/parcel-scanner';
import { FormField, FormSelect } from '@/components/form-field';
import { OrderStatus } from '@/components/order-status';
import { PageHeader } from '@/components/page-header';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import { StatusButton } from '@/components/status-button';
import {
    formatDate,
    formatDateTime,
    formatMoney,
    formatNumber,
    type CourierOption,
    type ParcelDetail,
    type RouteOption,
    type SelectOption,
} from '@/lib/parcels';
import { dashboard } from '@/routes';
import {
    assign as assignParcel,
    cancel as cancelParcel,
    index as parcelsIndex,
    label as parcelLabel,
} from '@/routes/parcels';
import { store as storeEvent } from '@/routes/parcels/events';

interface ShowParcelProps {
    parcel: ParcelDetail;
    notifications: {
        id: number;
        recipientType: 'sender' | 'recipient';
        recipientName: string;
        recipientPhone: string;
        channel: 'sms' | 'whatsapp';
        provider: string | null;
        status: 'sent' | 'failed' | 'pending' | 'not_configured';
        errorMessage: string | null;
        sentAt: string | null;
    }[];
    statusOptions: SelectOption[];
    couriers: CourierOption[];
    routes: RouteOption[];
}

function DetailRow({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div className="flex items-baseline justify-between gap-4 border-b border-border/70 py-2 last:border-b-0">
            <span className="eyebrow shrink-0">{label}</span>
            <span className="text-right text-[12px] font-medium">
                {value ?? '—'}
            </span>
        </div>
    );
}

function AddressBlock({
    eyebrow,
    name,
    lines,
    icon: Icon,
}: {
    eyebrow: string;
    name: string;
    lines: (string | null | undefined)[];
    icon: typeof MapPin;
}) {
    return (
        <div className="rounded-xl border border-border bg-background/60 p-4">
            <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Icon size={14} />
                </span>
                <span className="eyebrow">{eyebrow}</span>
            </div>
            <div className="mt-3 text-[13px] font-semibold">{name}</div>
            <div className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                {lines.filter(Boolean).map((line, index) => (
                    <div key={index}>{line}</div>
                ))}
            </div>
        </div>
    );
}

export default function ShowParcel({
    parcel,
    notifications,
    statusOptions,
    couriers,
    routes,
}: ShowParcelProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const { openScanner } = useScanner();
    const scannableStatuses = statusOptions.filter((option) =>
        parcel.allowedNextStatuses.includes(option.value),
    );
    const defaultTransport = routes.find(
        (route) => route.id === parcel.routeId,
    )?.name;

    return (
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="mx-auto max-w-[1320px] space-y-5">
                <PageHeader
                    condense={false}
                    title={parcel.trackingNumber}
                    description={`${parcel.senderCity} → ${parcel.recipientCity} · ${parcel.serviceLabel}`}
                    breadcrumbs={[
                        { label: 'Overview', href: dashboard(slug).url },
                        { label: 'Parcels', href: parcelsIndex(slug).url },
                    ]}
                    linkAs={Link}
                    badge={
                        <ParcelStatusPill
                            label={parcel.statusLabel}
                            tone={parcel.statusTone}
                            size="md"
                        />
                    }
                    meta={
                        <span className="text-[11px] text-muted-foreground">
                            Booked {formatDateTime(parcel.createdAt)} · ETA{' '}
                            {formatDateTime(parcel.estimatedDeliveryAt)} ·{' '}
                            {parcel.courierName ?? 'Unassigned courier'}
                        </span>
                    }
                    actions={[
                        {
                            id: 'label',
                            label: 'Print label',
                            icon: <Printer size={14} />,
                            onAction: () =>
                                window.open(
                                    parcelLabel([slug, parcel.id]).url,
                                    '_blank',
                                ),
                        },
                    ]}
                />

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                    <OrderStatus
                        number={parcel.trackingNumber}
                        status={
                            parcel.stage as
                                | 'ordered'
                                | 'packed'
                                | 'shipped'
                                | 'out'
                                | 'delivered'
                                | 'cancelled'
                        }
                        eta={parcel.estimatedDeliveryAt ?? undefined}
                        address={`${parcel.recipientAddress}, ${parcel.recipientCity}`}
                        carrier={parcel.courierName ?? 'Unassigned'}
                        tracking={parcel.trackingNumber}
                        events={parcel.events.map((event) => ({
                            id: String(event.id),
                            at: event.occurredAt,
                            title: event.title ?? event.statusLabel,
                            place: event.location ?? undefined,
                        }))}
                        visibleEvents={4}
                    />

                    <div className="space-y-4">
                        <section className="surface p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="eyebrow">Scan event</div>
                                    <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                        Record a tracking update
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => openScanner()}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-semibold text-accent-foreground transition-colors hover:bg-accent/80"
                                >
                                    <ScanLine size={14} /> Camera scan
                                </button>
                            </div>

                            {parcel.status === 'cancelled' ||
                            parcel.status === 'delivered' ? (
                                <div className="mt-4 rounded-xl border border-dashed border-border bg-background/60 p-4 text-[12px] text-muted-foreground">
                                    This parcel has reached a terminal status
                                    and cannot receive further transit scans.
                                </div>
                            ) : (
                                <Form
                                    action={storeEvent([slug, parcel.id])}
                                    method="post"
                                    className="mt-4 space-y-3"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="grid grid-cols-2 gap-3">
                                                <FormSelect
                                                    name="status"
                                                    label="New status"
                                                    required
                                                    defaultValue={
                                                        parcel.nextStatus ??
                                                        'in_transit'
                                                    }
                                                    options={scannableStatuses}
                                                    error={errors.status}
                                                />
                                                <FormField
                                                    name="location"
                                                    label="Location"
                                                    defaultValue={
                                                        parcel.currentLocation ??
                                                        ''
                                                    }
                                                    placeholder="Central sorting"
                                                    error={errors.location}
                                                />
                                            </div>
                                            <FormField
                                                name="description"
                                                label="Scan note"
                                                placeholder="Signed by recipient, handed to courier…"
                                                error={errors.description}
                                            />
                                            <div className="flex items-center justify-between gap-2 pt-1">
                                                <span className="text-[11px] text-muted-foreground">
                                                    Recorded by your team
                                                </span>
                                                <StatusButton
                                                    type="submit"
                                                    disabled={processing}
                                                    status={
                                                        processing
                                                            ? 'pending'
                                                            : 'idle'
                                                    }
                                                    labels={{
                                                        idle: 'Record scan',
                                                        pending: 'Saving…',
                                                        success: 'Scanned',
                                                    }}
                                                    icon={
                                                        <ScanLine size={14} />
                                                    }
                                                />
                                            </div>
                                        </>
                                    )}
                                </Form>
                            )}
                        </section>

                        <section className="surface p-5">
                            <div className="eyebrow">Assignment</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Courier &amp; route
                            </h2>
                            <Form
                                action={assignParcel([slug, parcel.id])}
                                method="patch"
                                className="mt-4 space-y-3"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid grid-cols-2 gap-3">
                                            <FormSelect
                                                name="courier_id"
                                                label="Courier"
                                                defaultValue={
                                                    parcel.courierId ?? ''
                                                }
                                                options={couriers.map(
                                                    (courier) => ({
                                                        value: courier.id,
                                                        label: courier.name,
                                                    }),
                                                )}
                                                placeholder="Unassigned"
                                                error={errors.courier_id}
                                            />
                                            <FormSelect
                                                name="route_id"
                                                label="Route"
                                                defaultValue={
                                                    parcel.routeId ?? ''
                                                }
                                                options={routes.map(
                                                    (route) => ({
                                                        value: route.id,
                                                        label: `${route.code} · ${route.name}`,
                                                    }),
                                                )}
                                                placeholder="No route"
                                                error={errors.route_id}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between gap-2 pt-1">
                                            <span className="text-[11px] text-muted-foreground">
                                                {defaultTransport ??
                                                    'Not on a manifest'}
                                            </span>
                                            <StatusButton
                                                type="submit"
                                                variant="outline"
                                                disabled={processing}
                                                status={
                                                    processing
                                                        ? 'pending'
                                                        : 'idle'
                                                }
                                                labels={{
                                                    idle: 'Update assignment',
                                                    pending: 'Saving…',
                                                    success: 'Updated',
                                                }}
                                            />
                                        </div>
                                    </>
                                )}
                            </Form>
                        </section>

                        {parcel.canCancel && (
                            <Form
                                action={cancelParcel([slug, parcel.id])}
                                method="post"
                            >
                                <button
                                    type="submit"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[12px] font-semibold text-destructive transition-colors hover:bg-destructive/10"
                                >
                                    <XCircle size={14} /> Cancel parcel
                                </button>
                            </Form>
                        )}
                    </div>
                </div>

                <section className="surface p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <div className="eyebrow">Creation messages</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                Sender and receiver notifications
                            </h2>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                Sent means the provider accepted the request;
                                carrier delivery receipts are not connected yet.
                            </p>
                        </div>
                        {notifications.some(
                            (notification) => notification.status === 'failed',
                        ) && (
                            <CircleAlert
                                className="mt-1 shrink-0 text-amber-600"
                                size={16}
                            />
                        )}
                    </div>

                    {notifications.length > 0 ? (
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {notifications.map((notification) => {
                                const Icon =
                                    notification.channel === 'sms'
                                        ? Smartphone
                                        : MessageCircle;
                                const statusLabel =
                                    notification.status === 'sent'
                                        ? 'Sent to provider'
                                        : notification.status === 'failed'
                                          ? 'Failed'
                                          : notification.status === 'pending'
                                            ? 'Sending'
                                            : 'Not configured';
                                const statusTone =
                                    notification.status === 'sent'
                                        ? 'success'
                                        : notification.status === 'failed'
                                          ? 'danger'
                                          : notification.status === 'pending'
                                            ? 'warning'
                                            : 'neutral';

                                return (
                                    <div
                                        key={notification.id}
                                        className="rounded-xl border border-border bg-background/60 p-3"
                                    >
                                        <div className="flex items-start gap-2.5">
                                            <span
                                                className={`grid size-8 shrink-0 place-items-center rounded-lg ${notification.channel === 'sms' ? 'bg-sky-500/10 text-sky-600' : 'bg-emerald-500/10 text-emerald-600'}`}
                                            >
                                                <Icon size={15} />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="text-[12px] font-semibold">
                                                        {notification.recipientType ===
                                                        'sender'
                                                            ? 'Sender'
                                                            : 'Receiver'}{' '}
                                                        ·{' '}
                                                        {notification.channel ===
                                                        'sms'
                                                            ? 'SMS'
                                                            : 'WhatsApp'}
                                                    </div>
                                                    <Badge
                                                        size="sm"
                                                        tone={statusTone}
                                                    >
                                                        {statusLabel}
                                                    </Badge>
                                                </div>
                                                <div className="mt-1 text-[11px] text-muted-foreground">
                                                    {notification.recipientName}{' '}
                                                    ·{' '}
                                                    {
                                                        notification.recipientPhone
                                                    }
                                                </div>
                                                {notification.errorMessage && (
                                                    <p className="mt-2 text-[11px] text-destructive">
                                                        {
                                                            notification.errorMessage
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-4 rounded-xl border border-dashed border-border p-4 text-[12px] text-muted-foreground">
                            No creation messages are recorded for this parcel.
                        </div>
                    )}
                </section>

                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="surface p-5 lg:col-span-2">
                        <div className="eyebrow">Addresses</div>
                        <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                            Sender &amp; recipient
                        </h2>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            <AddressBlock
                                eyebrow="From"
                                name={parcel.senderName}
                                icon={UserRound}
                                lines={[
                                    parcel.senderAddress,
                                    `${parcel.senderCity}${parcel.senderPostalCode ? ` ${parcel.senderPostalCode}` : ''}`,
                                    parcel.senderPhone,
                                    parcel.senderEmail,
                                ]}
                            />
                            <AddressBlock
                                eyebrow="To"
                                name={parcel.recipientName}
                                icon={MapPin}
                                lines={[
                                    parcel.recipientAddress,
                                    `${parcel.recipientCity}${parcel.recipientPostalCode ? ` ${parcel.recipientPostalCode}` : ''}`,
                                    parcel.recipientPhone,
                                    parcel.recipientEmail,
                                ]}
                            />
                        </div>
                        {parcel.notes && (
                            <div className="mt-3 rounded-xl border border-border bg-background/60 p-3 text-[12px] text-muted-foreground">
                                <span className="eyebrow mr-2">Handling</span>
                                {parcel.notes}
                            </div>
                        )}
                    </div>

                    <div className="surface p-5">
                        <div className="eyebrow">Manifest</div>
                        <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                            Parcel specifics
                        </h2>
                        <div className="mt-3">
                            <DetailRow
                                label="Service"
                                value={parcel.serviceLabel}
                            />
                            <DetailRow
                                label="Contents"
                                value={parcel.description}
                            />
                            <DetailRow
                                label="Weight"
                                value={
                                    parcel.weightKg
                                        ? `${formatNumber(parcel.weightKg, 2)} kg`
                                        : null
                                }
                            />
                            <DetailRow
                                label="Dimensions"
                                value={
                                    parcel.lengthCm &&
                                    parcel.widthCm &&
                                    parcel.heightCm
                                        ? `${parcel.lengthCm} × ${parcel.widthCm} × ${parcel.heightCm} cm`
                                        : null
                                }
                            />
                            <DetailRow
                                label="Declared value"
                                value={formatMoney(parcel.declaredValue)}
                            />
                            <DetailRow
                                label="COD"
                                value={formatMoney(parcel.codAmount)}
                            />
                            <DetailRow
                                label="Current location"
                                value={parcel.currentLocation}
                            />
                            <DetailRow label="Route" value={parcel.routeCode} />
                            <DetailRow
                                label="Picked up"
                                value={formatDateTime(parcel.pickupAt)}
                            />
                            <DetailRow
                                label="Delivered"
                                value={formatDateTime(parcel.deliveredAt)}
                            />
                        </div>
                        <Link
                            href="/track"
                            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:underline"
                        >
                            <Truck size={13} /> Customer tracking portal
                        </Link>
                    </div>
                </div>

                <section className="surface overflow-hidden">
                    <div className="flex items-center justify-between border-b border-border px-5 py-4">
                        <div>
                            <div className="eyebrow">Audit trail</div>
                            <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                All scans ({parcel.events.length})
                            </h2>
                        </div>
                        <Badge tone="primary" outline>
                            {`${formatDate(parcel.createdAt)} – ${parcel.deliveredAt ? formatDate(parcel.deliveredAt) : 'now'}`}
                        </Badge>
                    </div>
                    <div className="divide-y divide-border">
                        {parcel.events.map((event) => (
                            <div
                                key={event.id}
                                className="flex items-center gap-4 px-5 py-3"
                            >
                                <ParcelStatusPill
                                    label={event.statusLabel}
                                    tone={event.statusTone ?? 'neutral'}
                                    dot={false}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[12px] font-semibold">
                                        {event.title}
                                    </div>
                                    <div className="truncate text-[10px] text-muted-foreground">
                                        {event.location ??
                                            'Location not recorded'}
                                        {event.recorderName
                                            ? ` · by ${event.recorderName}`
                                            : ''}
                                        {event.description
                                            ? ` · ${event.description}`
                                            : ''}
                                    </div>
                                </div>
                                <span className="num shrink-0 text-[11px] text-muted-foreground">
                                    {formatDateTime(event.occurredAt)}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="pb-2">
                    <Link
                        href={parcelsIndex(slug)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft size={14} /> Back to parcels
                    </Link>
                </div>
            </div>
        </div>
    );
}
