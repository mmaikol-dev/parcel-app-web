<?php

namespace Database\Seeders;

use App\Enums\ParcelStatus;
use App\Enums\RouteStatus;
use App\Enums\ServiceLevel;
use App\Enums\TeamRole;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DeliveryDemoSeeder extends Seeder
{
    /**
     * Seed a realistic operations dataset for the demo team.
     */
    public function run(): void
    {
        if (Parcel::query()->exists()) {
            return;
        }

        $owner = User::query()->where('email', 'test@example.com')->firstOrFail();
        $team = $owner->currentTeam ?? $owner->personalTeam();

        if (! $team instanceof Team) {
            $team = Team::factory()->personal()->create(['name' => $owner->name."'s Team"]);
            $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);
            $owner->switchTeam($team);
        }

        $courierNames = ['Maya Chen', 'Daniel Okafor', 'Elena Rossi', 'Tomás Vega'];
        $couriers = collect($courierNames)->map(function (string $name) use ($team) {
            $courier = User::query()->firstOrCreate(
                ['email' => Str::slug($name).'@meridian.test'],
                ['name' => $name, 'password' => bcrypt('password'), 'email_verified_at' => now()],
            );

            if (! $team->members()->where('users.id', $courier->id)->exists()) {
                $team->members()->attach($courier, ['role' => TeamRole::Member->value]);
            }

            return $courier;
        });

        $cityPairs = [
            ['Austin', 'Dallas'], ['Seattle', 'Portland'], ['Chicago', 'Detroit'],
            ['Boston', 'New York'], ['Denver', 'Phoenix'], ['Miami', 'Orlando'],
            ['Atlanta', 'Charlotte'], ['San Francisco', 'Oakland'], ['Minneapolis', 'Milwaukee'],
        ];

        $routes = collect([
            ['code' => 'RT-AUS-01', 'name' => 'Austin to Dallas express', 'origin' => 'Austin', 'destination' => 'Dallas', 'vehicle' => 'Van 01', 'status' => RouteStatus::Dispatched, 'courier' => 0],
            ['code' => 'RT-CHI-02', 'name' => 'Chicago metro loop', 'origin' => 'Chicago', 'destination' => 'Detroit', 'vehicle' => 'Van 02', 'status' => RouteStatus::Dispatched, 'courier' => 1],
            ['code' => 'RT-SEA-03', 'name' => 'Puget Sound same day', 'origin' => 'Seattle', 'destination' => 'Portland', 'vehicle' => 'Cargo bike 07', 'status' => RouteStatus::Planned, 'courier' => 2],
            ['code' => 'RT-MIA-04', 'name' => 'South Florida line', 'origin' => 'Miami', 'destination' => 'Orlando', 'vehicle' => 'Box truck 04', 'status' => RouteStatus::Completed, 'courier' => 3],
            ['code' => 'RT-BOS-05', 'name' => 'Northeast corridor', 'origin' => 'Boston', 'destination' => 'New York', 'vehicle' => 'Van 03', 'status' => RouteStatus::Planned, 'courier' => 0],
        ])->map(function (array $definition) use ($team, $couriers) {
            return DeliveryRoute::query()->create([
                'team_id' => $team->id,
                'courier_id' => $couriers[$definition['courier']]->id,
                'code' => $definition['code'],
                'name' => $definition['name'],
                'origin' => $definition['origin'],
                'destination' => $definition['destination'],
                'vehicle' => $definition['vehicle'],
                'status' => $definition['status'],
                'departure_at' => $definition['status'] === RouteStatus::Planned ? now()->addHours(6) : now()->subHours(5),
                'completed_at' => $definition['status'] === RouteStatus::Completed ? now()->subHours(2) : null,
            ]);
        });

        $statuses = array_merge(
            array_fill(0, 5, ParcelStatus::Pending),
            array_fill(0, 4, ParcelStatus::PickedUp),
            array_fill(0, 7, ParcelStatus::InTransit),
            array_fill(0, 6, ParcelStatus::OutForDelivery),
            array_fill(0, 11, ParcelStatus::Delivered),
            [ParcelStatus::Exception, ParcelStatus::Exception],
            [ParcelStatus::Cancelled],
        );

        $descriptions = ['Electronics', 'Documents', 'Apparel', 'Home goods', 'Groceries', 'Medical supplies', 'Auto parts'];
        $hubLocations = ['North hub', 'Central sorting', 'East depot', 'Airport freight terminal'];

        foreach ($statuses as $index => $status) {
            [$origin, $destination] = $cityPairs[$index % count($cityPairs)];
            $service = $index % 5 === 0 ? ServiceLevel::Express : ($index % 9 === 0 ? ServiceLevel::SameDay : ServiceLevel::Standard);
            $createdAt = now()->subDays(13 - ($index % 14))->subHours($index % 9);
            $eta = (clone $createdAt)->addDays($service->deliveryDays() + 1)->setTime(17, 0);
            $courier = $couriers[$index % $couriers->count()];
            $route = $routes[$index % $routes->count()];

            $parcel = Parcel::query()->create([
                'team_id' => $team->id,
                'route_id' => $route->id,
                'courier_id' => $courier->id,
                'created_by' => $owner->id,
                'tracking_number' => 'MP-26-'.strtoupper(Str::padLeft(base_convert((string) (1048576 + $index * 7919), 10, 36), 6, '0')),
                'status' => $status,
                'service_level' => $service,
                'description' => $descriptions[$index % count($descriptions)],
                'weight_kg' => number_format(0.8 + ($index % 14) * 1.35, 2, '.', ''),
                'length_cm' => 20 + ($index % 6) * 8,
                'width_cm' => 15 + ($index % 5) * 6,
                'height_cm' => 10 + ($index % 4) * 7,
                'declared_value' => number_format(45 + ($index * 37) % 900, 2, '.', ''),
                'cod_amount' => $index % 6 === 0 ? number_format(35 + ($index * 11) % 200, 2, '.', '') : 0,
                'sender_name' => fake()->name(),
                'sender_phone' => '+1 512 555 01'.str_pad((string) ($index % 100), 2, '0', STR_PAD_LEFT),
                'sender_email' => 'sender'.($index + 1).'@example.test',
                'sender_address' => fake()->streetAddress(),
                'sender_city' => $origin,
                'sender_postal_code' => '78'.str_pad((string) ($index % 100), 3, '0', STR_PAD_LEFT),
                'recipient_name' => fake()->name(),
                'recipient_phone' => '+1 214 555 02'.str_pad((string) ($index % 100), 2, '0', STR_PAD_LEFT),
                'recipient_email' => 'recipient'.($index + 1).'@example.test',
                'recipient_address' => fake()->streetAddress(),
                'recipient_city' => $destination,
                'recipient_postal_code' => '75'.str_pad((string) ($index % 100), 3, '0', STR_PAD_LEFT),
                'current_location' => $this->locationFor($status, $destination, $hubLocations, $index),
                'pickup_at' => $this->hasReached($status, ParcelStatus::PickedUp) ? (clone $createdAt)->addHours(3) : null,
                'estimated_delivery_at' => $eta,
                'delivered_at' => $status === ParcelStatus::Delivered ? (clone $eta)->subHours(2)->min(now()->subHour()) : null,
                'notes' => $index % 7 === 0 ? 'Leave with reception if unavailable.' : null,
                'created_at' => $createdAt,
                'updated_at' => $status === ParcelStatus::Delivered ? (clone $eta)->subHours(2)->min(now()->subHour()) : now()->subHours($index % 8),
            ]);

            $this->seedEvents($team->id, $courier->id, $parcel, $status, $createdAt, $eta, $destination, $hubLocations, $descriptions[$index % count($descriptions)]);
        }
    }

    /**
     * Determine the parcel's current location from its status.
     *
     * @param  array<int, string>  $hubs
     */
    protected function locationFor(ParcelStatus $status, string $destination, array $hubs, int $index): string
    {
        return match ($status) {
            ParcelStatus::Pending => 'Awaiting pickup',
            ParcelStatus::PickedUp => $hubs[$index % count($hubs)],
            ParcelStatus::InTransit, ParcelStatus::Exception => $hubs[($index + 1) % count($hubs)],
            ParcelStatus::OutForDelivery, ParcelStatus::Delivered => $destination,
            ParcelStatus::Cancelled => 'Cancelled at origin',
        };
    }

    /**
     * Seed a chronological tracking history for a parcel.
     *
     * @param  array<int, string>  $hubs
     */
    protected function seedEvents(
        int $teamId,
        int $courierId,
        Parcel $parcel,
        ParcelStatus $status,
        CarbonInterface $createdAt,
        CarbonInterface $eta,
        string $destination,
        array $hubs,
        string $description,
    ): void {
        $sequence = [
            ParcelStatus::Pending,
            ParcelStatus::PickedUp,
            ParcelStatus::InTransit,
            ParcelStatus::OutForDelivery,
            ParcelStatus::Delivered,
        ];

        $reached = $status === ParcelStatus::Exception
            ? [ParcelStatus::Pending, ParcelStatus::PickedUp, ParcelStatus::InTransit]
            : ($status === ParcelStatus::Cancelled
                ? [ParcelStatus::Pending]
                : array_slice($sequence, 0, array_search($status, $sequence, true) + 1));

        foreach ($reached as $step => $stage) {
            $occurredAt = (match ($stage) {
                ParcelStatus::Pending => $createdAt,
                ParcelStatus::PickedUp => (clone $createdAt)->addHours(3),
                ParcelStatus::InTransit => (clone $createdAt)->addHours(14),
                ParcelStatus::OutForDelivery => (clone $eta)->subHours(6),
                ParcelStatus::Delivered => (clone $eta)->subHours(2),
            })->min(now()->subMinutes(15));

            ParcelEvent::query()->create([
                'team_id' => $teamId,
                'parcel_id' => $parcel->id,
                'recorded_by' => $step === 0 ? null : $courierId,
                'status' => $stage,
                'title' => $stage->scanTitle(),
                'location' => $stage === ParcelStatus::Pending
                    ? $parcel->sender_city
                    : ($stage === ParcelStatus::OutForDelivery || $stage === ParcelStatus::Delivered
                        ? $destination
                        : $hubs[$step % count($hubs)]),
                'description' => $stage === ParcelStatus::Pending
                    ? 'Label created for '.$description.'.'
                    : null,
                'occurred_at' => $occurredAt,
            ]);
        }

        if (in_array($status, [ParcelStatus::Exception, ParcelStatus::Cancelled], true)) {
            ParcelEvent::query()->create([
                'team_id' => $teamId,
                'parcel_id' => $parcel->id,
                'recorded_by' => $courierId,
                'status' => $status,
                'title' => $status->scanTitle(),
                'location' => $parcel->current_location,
                'description' => $status === ParcelStatus::Exception
                    ? 'Recipient address could not be verified. Awaiting instructions.'
                    : 'Cancelled before dispatch.',
                'occurred_at' => now()->subHours(1),
            ]);
        }
    }

    /**
     * Determine whether a parcel progressed at least as far as the given status.
     */
    protected function hasReached(ParcelStatus $current, ParcelStatus $milestone): bool
    {
        $order = [
            ParcelStatus::Pending,
            ParcelStatus::PickedUp,
            ParcelStatus::InTransit,
            ParcelStatus::OutForDelivery,
            ParcelStatus::Delivered,
        ];

        return array_search($current, $order, true) >= array_search($milestone, $order, true);
    }
}
