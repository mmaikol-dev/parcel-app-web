<?php

namespace App\Enums;

enum ParcelStatus: string
{
    case Pending = 'pending';
    case PickedUp = 'picked_up';
    case InTransit = 'in_transit';
    case OutForDelivery = 'out_for_delivery';
    case Delivered = 'delivered';
    case Exception = 'exception';
    case Cancelled = 'cancelled';

    /**
     * Get the display label for the status.
     */
    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::PickedUp => 'Picked up',
            self::InTransit => 'In transit',
            self::OutForDelivery => 'Out for delivery',
            self::Delivered => 'Delivered',
            self::Exception => 'Exception',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * Get the badge tone for the status.
     */
    public function tone(): string
    {
        return match ($this) {
            self::Pending => 'neutral',
            self::PickedUp => 'primary',
            self::InTransit => 'primary',
            self::OutForDelivery => 'warning',
            self::Delivered => 'success',
            self::Exception, self::Cancelled => 'danger',
        };
    }

    /**
     * Get the route stage shown on the parcel's tracking route.
     */
    public function stage(): string
    {
        return match ($this) {
            self::Pending => 'ordered',
            self::PickedUp => 'packed',
            self::InTransit, self::Exception => 'shipped',
            self::OutForDelivery => 'out',
            self::Delivered => 'delivered',
            self::Cancelled => 'cancelled',
        };
    }

    /**
     * Determine whether no further transit scans are expected.
     */
    public function isTerminal(): bool
    {
        return in_array($this, [self::Delivered, self::Cancelled], true);
    }

    /**
     * Determine whether the parcel may still be cancelled.
     */
    public function canCancel(): bool
    {
        return in_array($this, [self::Pending, self::PickedUp], true);
    }

    /**
     * Get the next status in the normal delivery lifecycle.
     */
    public function next(): ?self
    {
        return match ($this) {
            self::Pending => self::PickedUp,
            self::PickedUp => self::InTransit,
            self::InTransit => self::OutForDelivery,
            self::OutForDelivery => self::Delivered,
            self::Exception => self::OutForDelivery,
            default => null,
        };
    }

    /**
     * Get the statuses that may follow the current parcel status.
     *
     * @return array<int, self>
     */
    public function allowedNextStatuses(): array
    {
        return match ($this) {
            self::Pending => [self::PickedUp, self::Exception],
            self::PickedUp => [self::InTransit, self::Exception],
            self::InTransit => [self::OutForDelivery, self::Exception],
            self::OutForDelivery => [self::Delivered, self::Exception],
            self::Exception => [self::OutForDelivery],
            self::Delivered, self::Cancelled => [],
        };
    }

    /**
     * Get the scan title recorded when a parcel reaches this status.
     */
    public function scanTitle(): string
    {
        return match ($this) {
            self::Pending => 'Shipping label created',
            self::PickedUp => 'Picked up from sender',
            self::InTransit => 'Arrived at sorting hub',
            self::OutForDelivery => 'Out for delivery',
            self::Delivered => 'Delivered to recipient',
            self::Exception => 'Delivery exception',
            self::Cancelled => 'Parcel cancelled',
        };
    }

    /**
     * Get the selectable options for forms.
     *
     * @return array<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return collect(self::cases())
            ->map(fn (self $status) => ['value' => $status->value, 'label' => $status->label()])
            ->all();
    }
}
