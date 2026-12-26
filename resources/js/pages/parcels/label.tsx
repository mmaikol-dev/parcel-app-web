import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Download,
    LoaderCircle,
    Printer,
} from 'lucide-react';
import { ParcelStatusPill } from '@/components/parcel-status-pill';
import { formatDate, formatNumber, type ParcelDetail } from '@/lib/parcels';
import { index as parcelsIndex } from '@/routes/parcels';
import { downloadWaybill } from '@/lib/waybill-pdf';

interface LabelProps {
    parcel: ParcelDetail;
}

export default function ParcelLabel({ parcel }: LabelProps) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const [printerStage, setPrinterStage] = useState<
        'processing' | 'printing' | 'complete'
    >('processing');

    useEffect(() => {
        const printingTimeout = window.setTimeout(() => {
            setPrinterStage('printing');
        }, 350);
        const completeTimeout = window.setTimeout(() => {
            downloadWaybill(parcel);
            setPrinterStage('complete');
        }, 2250);

        return () => {
            window.clearTimeout(printingTimeout);
            window.clearTimeout(completeTimeout);
        };
    }, [parcel]);

    function handleDownloadWaybill() {
        downloadWaybill(parcel);
        setPrinterStage('complete');
    }

    return (
        <div className="min-h-screen bg-background px-4 py-8 print:bg-white print:p-0">
            <div className="mx-auto max-w-[420px]">
                <div className="mb-4 flex items-center justify-between print:hidden">
                    <Link
                        href={parcelsIndex(slug)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft size={14} /> Back to parcel
                    </Link>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleDownloadWaybill}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-[11px] font-semibold hover:bg-muted"
                        >
                            <Download size={14} /> Download waybill
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#141B23] px-3.5 py-2 text-[11px] font-semibold text-white hover:bg-[#1d2733]"
                        >
                            <Printer size={14} /> Print
                        </button>
                    </div>
                </div>

                <section
                    aria-label="Waybill printer"
                    className="receipt-printer mb-5"
                    data-stage={printerStage}
                >
                    <div className="receipt-printer-machine receipt-machine overflow-hidden rounded-[22px] border border-[#2b333c] bg-[#141B23] p-4 text-white shadow-[0_24px_60px_-38px_rgba(8,12,20,0.9)] print:hidden">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="grid size-8 place-items-center rounded-lg bg-white/10 text-[#C8F169]">
                                    {printerStage === 'complete' ? (
                                        <CheckCircle2 size={16} />
                                    ) : (
                                        <LoaderCircle
                                            className="animate-spin motion-reduce:animate-none"
                                            size={16}
                                        />
                                    )}
                                </span>
                                <div className="min-w-0">
                                    <div className="text-[10px] font-semibold tracking-[0.16em] text-white/45 uppercase">
                                        Waybill printer
                                    </div>
                                    <div
                                        className="mt-0.5 truncate text-[12px] font-semibold"
                                        aria-live="polite"
                                    >
                                        {printerStage === 'complete'
                                            ? 'Waybill downloaded'
                                            : printerStage === 'printing'
                                              ? 'Printing your waybill…'
                                              : 'Preparing your waybill…'}
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-full border border-[#C8F169]/20 bg-[#C8F169]/10 px-2.5 py-1 text-[9px] font-semibold text-[#C8F169]">
                                {printerStage === 'complete'
                                    ? 'READY'
                                    : printerStage === 'printing'
                                      ? 'PRINTING'
                                      : 'PROCESSING'}
                            </div>
                        </div>
                        <div className="mt-4 h-2 rounded-full bg-black/60 p-0.5 shadow-inner">
                            <div className="receipt-printer-progress h-full rounded-full bg-[#C8F169]" />
                        </div>
                        <div className="mt-3 text-[10px] text-white/45">
                            A PDF copy downloads automatically. You can print
                            the receipt below.
                        </div>
                        <div
                            aria-hidden="true"
                            className="receipt-printer-slot print:hidden"
                        />
                    </div>

                    <div className="receipt-printer-output">
                        <div className="receipt-printer-feed">
                            <div className="receipt-paper overflow-hidden rounded-2xl border border-border bg-card shadow-sm print:rounded-none print:border-0 print:shadow-none">
                                <div className="flex items-center justify-between bg-[#141B23] px-6 py-4 text-white">
                                    <div>
                                        <div className="text-[16px] font-black tracking-[-0.06em]">
                                            MERIDIAN{' '}
                                            <span className="text-[#C8F169]">
                                                DISPATCH
                                            </span>
                                        </div>
                                        <div className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-white/50 uppercase">
                                            Waybill · {parcel.serviceLabel}
                                        </div>
                                    </div>
                                    <ParcelStatusPill
                                        label={parcel.statusLabel}
                                        tone={parcel.statusTone}
                                    />
                                </div>

                                <div className="px-6 py-5">
                                    <div className="eyebrow">
                                        Tracking number
                                    </div>
                                    <div className="num mt-1 text-[30px] font-bold tracking-[-0.04em]">
                                        {parcel.trackingNumber}
                                    </div>
                                    <div className="receipt-barcode mt-2 h-12 w-full text-foreground" />
                                    <div className="num mt-1 text-center text-[10px] tracking-[0.28em] text-muted-foreground">
                                        {parcel.trackingNumber.replace(
                                            /[^A-Z0-9]/g,
                                            '',
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 border-y border-dashed border-border px-6 py-5">
                                    <div>
                                        <div className="eyebrow">From</div>
                                        <div className="mt-2 text-[12px] font-bold">
                                            {parcel.senderName}
                                        </div>
                                        <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                            {parcel.senderAddress}
                                            <br />
                                            {parcel.senderCity}{' '}
                                            {parcel.senderPostalCode ?? ''}
                                            <br />
                                            {parcel.senderPhone}
                                        </div>
                                    </div>
                                    <div className="border-l border-dashed border-border pl-4">
                                        <div className="eyebrow">
                                            Deliver to
                                        </div>
                                        <div className="mt-2 text-[12px] font-bold">
                                            {parcel.recipientName}
                                        </div>
                                        <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                            {parcel.recipientAddress}
                                            <br />
                                            {parcel.recipientCity}{' '}
                                            {parcel.recipientPostalCode ?? ''}
                                            <br />
                                            {parcel.recipientPhone}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-3 px-6 py-5">
                                    <div>
                                        <div className="eyebrow">Weight</div>
                                        <div className="num mt-1 text-[13px] font-semibold">
                                            {parcel.weightKg
                                                ? `${formatNumber(parcel.weightKg, 2)} kg`
                                                : '—'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="eyebrow">Route</div>
                                        <div className="num mt-1 text-[13px] font-semibold">
                                            {parcel.routeCode ?? 'Unassigned'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="eyebrow">ETA</div>
                                        <div className="num mt-1 text-[13px] font-semibold">
                                            {formatDate(
                                                parcel.estimatedDeliveryAt,
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {parcel.notes && (
                                    <div className="border-t border-dashed border-border px-6 py-3 text-[11px] text-muted-foreground">
                                        <span className="eyebrow mr-2">
                                            Handling
                                        </span>
                                        {parcel.notes}
                                    </div>
                                )}

                                <div className="flex items-center justify-between bg-muted/60 px-6 py-3 text-[10px] text-muted-foreground">
                                    <span>Track at /track</span>
                                    <span>
                                        Booked {formatDate(parcel.createdAt)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
