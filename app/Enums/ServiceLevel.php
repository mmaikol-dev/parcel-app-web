<?php

namespace App\Enums;

enum ServiceLevel: string
{
    case Standard = 'standard';
    case Express = 'express';
    case SameDay = 'same_day';

    /**
     * Get the display label for the service level.
     */
    public function label(): string
    {
        return match ($this) {
            self::Standard => 'Standard',
            self::Express => 'Express',
            self::SameDay => 'Same day',
        };
    }

    /**
     * Get the estimated number of days to delivery.
     */
    public function deliveryDays(): int
    {
        return match ($this) {
            self::Standard => 3,
            self::Express => 1,
            self::SameDay => 0,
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
            ->map(fn (self $level) => ['value' => $level->value, 'label' => $level->label()])
            ->all();
    }
}
