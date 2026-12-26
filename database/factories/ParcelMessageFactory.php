<?php

namespace Database\Factories;

use App\Models\Parcel;
use App\Models\ParcelMessage;
use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ParcelMessage>
 */
class ParcelMessageFactory extends Factory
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
            'recipient_type' => 'recipient',
            'recipient_name' => fake()->name(),
            'recipient_phone' => '+254700000000',
            'channel' => 'sms',
            'provider' => 'twilio',
            'status' => 'sent',
            'body' => fake()->sentence(),
            'provider_message_id' => fake()->uuid(),
            'sent_at' => now(),
        ];
    }
}
