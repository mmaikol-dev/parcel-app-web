<?php

namespace Database\Factories;

use App\Enums\ParcelStatus;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<ParcelEvent>
 */
class ParcelEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'team_id' => Team::factory(),
            'parcel_id' => Parcel::factory(),
            'recorded_by' => null,
            'status' => ParcelStatus::Pending,
            'title' => ParcelStatus::Pending->scanTitle(),
            'location' => fake()->city().' depot',
            'description' => fake()->optional(0.4)->sentence(),
            'occurred_at' => Carbon::instance(fake()->dateTimeBetween('-7 days', 'now')),
        ];
    }

    /**
     * Indicate that the event belongs to the given parcel and status.
     */
    public function forStatus(ParcelStatus $status): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => $status,
            'title' => $status->scanTitle(),
        ]);
    }
}
