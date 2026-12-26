<?php

namespace Database\Factories;

use App\Enums\ParcelStatus;
use App\Enums\ServiceLevel;
use App\Models\Parcel;
use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<Parcel>
 */
class ParcelFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $createdAt = fake()->dateTimeBetween('-14 days', 'now');
        $service = fake()->randomElement(ServiceLevel::cases());
        $estimatedDeliveryAt = Carbon::instance($createdAt)->addDays($service->deliveryDays() + 1)->setTime(17, 0);

        return [
            'team_id' => Team::factory(),
            'tracking_number' => 'MP-'.now()->format('y').'-'.strtoupper(fake()->unique()->bothify('??????')),
            'status' => ParcelStatus::Pending,
            'service_level' => $service,
            'description' => fake()->randomElement(['Electronics', 'Documents', 'Apparel', 'Home goods', 'Groceries', 'Medical supplies']),
            'weight_kg' => fake()->randomFloat(2, 0.5, 25),
            'length_cm' => fake()->randomFloat(0, 12, 80),
            'width_cm' => fake()->randomFloat(0, 10, 55),
            'height_cm' => fake()->randomFloat(0, 8, 45),
            'declared_value' => fake()->randomFloat(2, 20, 1200),
            'cod_amount' => fake()->boolean(20) ? fake()->randomFloat(2, 15, 300) : 0,
            'sender_name' => fake()->name(),
            'sender_phone' => fake()->phoneNumber(),
            'sender_email' => fake()->safeEmail(),
            'sender_address' => fake()->streetAddress(),
            'sender_city' => fake()->city(),
            'sender_postal_code' => fake()->postcode(),
            'recipient_name' => fake()->name(),
            'recipient_phone' => fake()->phoneNumber(),
            'recipient_email' => fake()->safeEmail(),
            'recipient_address' => fake()->streetAddress(),
            'recipient_city' => fake()->city(),
            'recipient_postal_code' => fake()->postcode(),
            'current_location' => fake()->city().' depot',
            'pickup_at' => null,
            'estimated_delivery_at' => $estimatedDeliveryAt,
            'delivered_at' => null,
            'notes' => fake()->optional(0.2)->sentence(),
            'created_at' => $createdAt,
        ];
    }

    /**
     * Indicate that the parcel has reached the given status.
     */
    public function withStatus(ParcelStatus $status): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => $status,
            'pickup_at' => in_array($status, [
                ParcelStatus::PickedUp,
                ParcelStatus::InTransit,
                ParcelStatus::OutForDelivery,
                ParcelStatus::Delivered,
            ], true) ? now()->subDay() : null,
            'delivered_at' => $status === ParcelStatus::Delivered ? now()->subHours(3) : null,
        ]);
    }

    /**
     * Indicate that the parcel is in transit.
     */
    public function inTransit(): static
    {
        return $this->withStatus(ParcelStatus::InTransit);
    }

    /**
     * Indicate that the parcel is out for delivery.
     */
    public function outForDelivery(): static
    {
        return $this->withStatus(ParcelStatus::OutForDelivery);
    }

    /**
     * Indicate that the parcel has been delivered.
     */
    public function delivered(): static
    {
        return $this->withStatus(ParcelStatus::Delivered);
    }

    /**
     * Indicate that the parcel has an exception.
     */
    public function exception(): static
    {
        return $this->withStatus(ParcelStatus::Exception);
    }
}
