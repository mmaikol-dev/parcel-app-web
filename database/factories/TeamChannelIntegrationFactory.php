<?php

namespace Database\Factories;

use App\Models\Team;
use App\Models\TeamChannelIntegration;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TeamChannelIntegration>
 */
class TeamChannelIntegrationFactory extends Factory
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
            'channel' => 'whatsapp',
            'provider' => 'meta_cloud_api',
            'credentials' => [
                'business_account_id' => fake()->numerify('##########'),
                'phone_number_id' => fake()->numerify('###############'),
                'access_token' => fake()->sha256(),
                'app_secret' => fake()->sha256(),
                'webhook_verify_token' => fake()->sha256(),
            ],
            'configured_at' => now(),
        ];
    }
}
