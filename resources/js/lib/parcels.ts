import type { BadgeTone } from '@/components/badge';
import type { OrderStage } from '@/components/order-status';

export interface CourierOption {
    id: number;
    name: string;
    email: string;
}

export interface RouteOption {
    id: number;
    code: string;
    name: string;
    status: string;
}

export interface SelectOption {
    value: string;
    label: string;
}

export interface ParcelSummary {
    id: number;
    trackingNumber: string;
    status: string;
    statusLabel: string;
    statusTone: string;
    stage: string;
    serviceLevel: string;
    serviceLabel: string;
    description: string | null;
    weightKg: string | number | null;
    codAmount: string | number | null;
    senderName: string;
    senderCity: string;
    recipientName: string;
    recipientCity: string;
    recipientAddress?: string;
    recipientPhone?: string;
    courierId: number | null;
    courierName: string | null;
    routeId: number | null;
    routeCode: string | null;
    currentLocation: string | null;
    pickupAt: string | null;
    estimatedDeliveryAt: string | null;
    deliveredAt: string | null;
    createdAt: string | null;
}

export interface ParcelEvent {
    id: number;
    status: string;
    statusLabel: string;
    statusTone?: string;
    title: string | null;
    location: string | null;
    description?: string | null;
    occurredAt: string;
    recorderName?: string | null;
}

export interface ParcelDetail extends ParcelSummary {
    senderPhone: string;
    senderEmail: string | null;
    senderAddress: string;
    senderPostalCode: string | null;
    recipientPhone: string;
    recipientEmail: string | null;
    recipientPostalCode: string | null;
    lengthCm: number | null;
    widthCm: number | null;
    heightCm: number | null;
    declaredValue: string | number | null;
    notes: string | null;
    canCancel: boolean;
    nextStatus: string | null;
    nextStatusLabel: string | null;
    allowedNextStatuses: string[];
    events: ParcelEvent[];
}

export interface RouteSummary {
    id: number;
    code: string;
    name: string;
    origin: string;
    destination: string;
    vehicle: string | null;
    status: string;
    statusLabel: string;
    statusTone: string;
    courierId: number | null;
    courierName: string | null;
    departureAt: string | null;
    completedAt: string | null;
    notes: string | null;
    parcelCount?: number;
    deliveredCount?: number;
    progress?: number;
    parcels?: ParcelSummary[];
}

export function toneOf(tone: string): BadgeTone {
    if (
        tone === 'success' ||
        tone === 'warning' ||
        tone === 'danger' ||
        tone === 'primary'
    ) {
        return tone;
    }

    return 'neutral';
}

export function stageOf(stage: string): OrderStage | 'cancelled' {
    if (
        stage === 'ordered' ||
        stage === 'packed' ||
        stage === 'shipped' ||
        stage === 'out' ||
        stage === 'delivered' ||
        stage === 'cancelled'
    ) {
        return stage;
    }

    return 'ordered';
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
});

const shortTimeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
});

export function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    return dateFormatter.format(new Date(value));
}

export function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    return timeFormatter.format(new Date(value));
}

export function formatTime(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    return shortTimeFormatter.format(new Date(value));
}

export function formatNumber(
    value: string | number | null | undefined,
    decimals = 0,
): string {
    if (value === null || value === undefined || value === '') {
        return '—';
    }

    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(Number(value));
}

export function formatMoney(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
        return '$0.00';
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Number(value));
}
