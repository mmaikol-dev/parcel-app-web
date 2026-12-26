import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowRight, RadioTower, ScanLine, Search } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { ScannerProvider, useScanner } from '@/components/parcel-scanner';
import { FormField } from '@/components/form-field';
import { OrderStatus } from '@/components/order-status';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import { StatusButton } from '@/components/status-button';
import { formatDateTime, type ParcelEvent } from '@/lib/parcels';
import { dashboard } from '@/routes';
import { index as trackingIndex, lookup } from '@/routes/tracking';

interface PublicParcel {
    trackingNumber: string;
    status: string;
    statusLabel: string;
    statusTone: string;
    stage: string;
    serviceLabel: string;
    originCity: string;
    destinationCity: string;
    currentLocation: string | null;
    estimatedDeliveryAt: string | null;
    deliveredAt: string | null;
    events: ParcelEvent[];
}

interface TrackingProps {
    parcel: PublicParcel | null;
    query: string;
    notFound: boolean;
}

export default function Tracking({ parcel, query, notFound }: TrackingProps) {
    return (
        <ScannerProvider mode="public">
            <TrackingContent
                parcel={parcel}
                query={query}
                notFound={notFound}
            />
        </ScannerProvider>
    );
}

function TrackingContent({ parcel, query, notFound }: TrackingProps) {
    const slug = usePage().props.currentTeam?.slug;
    const { openScanner } = useScanner();

    return (
        <div className="scroll-slim min-h-screen bg-background">
            <div className="mx-auto max-w-[960px] px-4 py-8 md:px-6 md:py-12">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                        <div className="relative grid size-9 place-items-center rounded-xl bg-[#141B23] text-[17px] font-black tracking-[-0.09em] text-[#C8F169]">
                            M
                            <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#FF8A5B] ring-2 ring-background" />
                        </div>
                        <div>
                            <div className="text-[13px] font-bold tracking-[-0.02em]">
                                Meridian Dispatch
                            </div>
                            <div className="eyebrow">Customer tracking</div>
                        </div>
                    </div>
                    {slug ? (
                        <Link
                            href={dashboard(slug)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold hover:bg-accent"
                        >
                            Dispatch console <ArrowRight size={12} />
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold hover:bg-accent"
                        >
                            Staff login <ArrowRight size={12} />
                        </Link>
                    )}
                </div>

                <div className="relative mt-8 overflow-hidden rounded-[22px] bg-[#141B23] p-7 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)]">
                    <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[#C8F169]/20 blur-3xl" />
                    <div className="relative max-w-[600px]">
                        <div className="text-[11px] font-semibold tracking-[0.16em] text-[#C8F169] uppercase">
                            Where is my parcel?
                        </div>
                        <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-[-0.04em] sm:text-[34px]">
                            Live tracking, straight from the depot.
                        </h1>
                        <p className="mt-2 text-[12px] text-white/55">
                            Enter or scan the tracking number from your shipping
                            label to see its latest scan.
                        </p>

                        <Form
                            action={lookup()}
                            method="get"
                            className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end"
                        >
                            <FormField
                                name="q"
                                label="Tracking number"
                                defaultValue={query}
                                placeholder="MP-26-XXXXXX"
                                required
                                className="flex-1 [&_input]:border-white/15 [&_input]:bg-white/5 [&_input]:text-white [&_input]:placeholder:text-white/30 [&_label]:text-white/60"
                            />
                            <StatusButton
                                type="submit"
                                labels={{
                                    idle: 'Track parcel',
                                    pending: 'Looking up…',
                                    success: 'Found',
                                }}
                                icon={<Search size={14} />}
                                className="h-9 shrink-0 bg-[#C8F169] text-[#141B23] hover:bg-[#d8f88a]"
                            />
                            <button
                                type="button"
                                onClick={() => openScanner()}
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-3 text-[12px] font-semibold text-white hover:bg-white/10"
                            >
                                <ScanLine size={14} /> Scan label
                            </button>
                        </Form>
                    </div>
                </div>

                <div className="mt-6">
                    {notFound && (
                        <EmptyState
                            scene="search"
                            title="No parcel found"
                            description={`We couldn't find a consignment matching “${query}”. Check the number on your label and try again.`}
                            action={{
                                label: 'Clear search',
                                onAction: () =>
                                    window.location.assign(trackingIndex().url),
                            }}
                        />
                    )}

                    {parcel && (
                        <div className="space-y-4">
                            <div className="surface flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                                <div>
                                    <div className="eyebrow">
                                        Result for {parcel.trackingNumber}
                                    </div>
                                    <div className="mt-1 text-[15px] font-semibold tracking-[-0.02em]">
                                        {parcel.originCity} →{' '}
                                        {parcel.destinationCity}
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                                        {parcel.serviceLabel} · Current
                                        location:{' '}
                                        {parcel.currentLocation ??
                                            'Not recorded'}{' '}
                                        · Last update{' '}
                                        {formatDateTime(
                                            parcel.events[0]?.occurredAt,
                                        )}
                                    </div>
                                </div>
                                <ParcelStatusPill
                                    label={parcel.statusLabel}
                                    tone={parcel.statusTone}
                                    size="md"
                                />
                            </div>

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
                                address={`${parcel.destinationCity}`}
                                carrier="Meridian Dispatch"
                                tracking={parcel.trackingNumber}
                                events={parcel.events.map((event) => ({
                                    id: String(event.id),
                                    at: event.occurredAt,
                                    title: event.title ?? 'Scan recorded',
                                    place: event.location ?? undefined,
                                }))}
                                visibleEvents={5}
                            />
                        </div>
                    )}

                    {!parcel && !notFound && (
                        <div className="surface grid-dots flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                            <span className="grid size-11 place-items-center rounded-2xl bg-[#C8F169] text-[#141B23]">
                                <RadioTower size={20} />
                            </span>
                            <div>
                                <div className="text-[15px] font-semibold tracking-[-0.02em]">
                                    Ready when you are
                                </div>
                                <p className="mt-1 text-[12px] text-muted-foreground">
                                    Tracking numbers look like MP-26-XXXXXX and
                                    appear on every label.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <p className="mt-8 text-center text-[11px] text-muted-foreground">
                    Meridian Dispatch · Public tracking shows delivery progress
                    only, never personal addresses.
                </p>
            </div>
        </div>
    );
}
