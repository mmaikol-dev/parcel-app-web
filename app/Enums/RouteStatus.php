<?php

namespace App\Enums;

enum RouteStatus: string
{
    case Planned = 'planned';
    case Dispatched = 'dispatched';
    case Completed = 'completed';

    /**
     * Get the display label for the route status.
     */
    public function label(): string
    {
        return match ($this) {
            self::Planned => 'Planned',
            self::Dispatched => 'Dispatched',
            self::Completed => 'Completed',
        };
    }

    /**
     * Get the badge tone for the route status.
     */
    public function tone(): string
    {
        return match ($this) {
            self::Planned => 'neutral',
            self::Dispatched => 'warning',
            self::Completed => 'success',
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
