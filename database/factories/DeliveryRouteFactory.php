<?php

namespace Database\Factories;

use App\Enums\RouteStatus;
use App\Models\DeliveryRoute;
use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DeliveryRoute>
 */
class DeliveryRouteFactory extends Factory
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
            'courier_id' => null,
            'code' => 'RT-'.strtoupper(fake()->unique()->bothify('???-##')),
            'name' => ucfirst(fake()->city()).' to '.ucfirst(fake()->city()).' line',
            'origin' => fake()->city(),
            'destination' => fake()->city(),
            'vehicle' => fake()->randomElement(['Van 01', 'Van 02', 'Box truck 04', 'Cargo bike 07']),
            'status' => RouteStatus::Planned,
            'departure_at' => fake()->dateTimeBetween('-2 days', '+2 days'),
            'completed_at' => null,
            'notes' => fake()->optional(0.3)->sentence(),
        ];
    }

    /**
     * Indicate that the route has been dispatched.
     */
    public function dispatched(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => RouteStatus::Dispatched,
            'departure_at' => now()->subHours(2),
        ]);
    }

    /**
     * Indicate that the route has been completed.
     */
    public function completed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => RouteStatus::Completed,
            'departure_at' => now()->subDay(),
            'completed_at' => now()->subHours(4),
        ]);
    }
}
