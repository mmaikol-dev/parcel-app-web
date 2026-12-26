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
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class YearlyParcelSeeder extends Seeder
{
    /**
     * Seed a full year of parcel data for the demo team.
     */
    public function run(): void
    {
        if (Parcel::query()->where('tracking_number', 'like', 'YR-%')->exists()) {
            $this->command?->info('Yearly parcel data already seeded.');

            return;
        }

        $owner = User::query()->where('email', 'test@example.com')->first()
            ?? User::query()->first();

        if (! $owner instanceof User) {
            $this->command?->warn('No user found. Run DatabaseSeeder first.');

            return;
        }

        $team = $owner->currentTeam ?? $owner->personalTeam();

        if (! $team instanceof Team) {
            $team = Team::factory()->personal()->create(['name' => $owner->name."'s Team"]);
            $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);
            $owner->switchTeam($team);
        }

        $couriers = $this->ensureCouriers($team);
        $routes = $this->ensureRoutes($team, $couriers);

        $cityPairs = [
            ['Austin', 'Dallas'],
            ['Seattle', 'Portland'],
            ['Chicago', 'Detroit'],
            ['Boston', 'New York'],
            ['Denver', 'Phoenix'],
            ['Miami', 'Orlando'],
            ['Atlanta', 'Charlotte'],
            ['San Francisco', 'Oakland'],
            ['Minneapolis', 'Milwaukee'],
            ['Houston', 'San Antonio'],
            ['Los Angeles', 'San Diego'],
            ['Philadelphia', 'Baltimore'],
        ];

        $descriptions = ['Electronics', 'Documents', 'Apparel', 'Home goods', 'Groceries', 'Medical supplies', 'Auto parts', 'Office supplies', 'Beauty products', 'Sporting goods'];
        $hubs = ['North hub', 'Central sorting', 'East depot', 'Airport freight terminal', 'West consolidation'];

        $start = CarbonImmutable::now()->startOfYear();
        $end = CarbonImmutable::now()->endOfDay();
        $totalDays = (int) $start->diffInDays($end);
        $seq = 1;

        for ($day = 0; $day <= $totalDays; $day++) {
            $date = $start->addDays($day);

            // Lighter on weekends, some seasonal bump mid-year and holidays.
            $weekday = (int) $date->dayOfWeekIso; // 1 Mon .. 7 Sun
            $base = in_array($weekday, [6, 7], true) ? 2 : 6;
            $month = (int) $date->month;
            $seasonal = match (true) {
                in_array($month, [11, 12], true) => 4,
                in_array($month, [6, 7, 8], true) => 2,
                default => 0,
            };
            $count = max(1, $base + $seasonal + random_int(-1, 3));

            for ($i = 0; $i < $count; $i++) {
                $createdAt = $date->setTime(random_int(7, 19), random_int(0, 59), random_int(0, 59));
                if ($createdAt->greaterThan($end)) {
                    continue;
                }

                [$origin, $destination] = $cityPairs[($seq + $i) % count($cityPairs)];
                $service = $this->serviceFor($seq);
                $status = $this->statusFor($createdAt, $end, $seq);
                $courier = $couriers[$seq % $couriers->count()];
                $route = $routes[$seq % $routes->count()];
                $eta = $createdAt->addDays($service->deliveryDays() + 1)->setTime(17, 0);
                $description = $descriptions[$seq % count($descriptions)];
                $deliveredAt = null;
                $pickupAt = null;

                if ($this->hasReached($status, ParcelStatus::PickedUp)) {
                    $pickupAt = $createdAt->addHours(random_int(2, 6));
                }

                if ($status === ParcelStatus::Delivered) {
                    $deliveredAt = $eta->subHours(random_int(0, 8));
                    if ($deliveredAt->greaterThan($end)) {
                        $deliveredAt = $end->subHours(random_int(1, 48));
                    }
                    if ($deliveredAt->lessThan($createdAt)) {
                        $deliveredAt = $createdAt->addHours(random_int(6, 48));
                    }
                }

                $currentLocation = $this->locationFor($status, $destination, $hubs, $seq);
                $tracking = 'YR-'.now()->format('y').'-'.strtoupper(str_pad(dechex($seq), 6, '0', STR_PAD_LEFT));

                $parcel = Parcel::query()->create([
                    'team_id' => $team->id,
                    'route_id' => $route->id,
                    'courier_id' => $courier->id,
                    'created_by' => $owner->id,
                    'tracking_number' => $tracking,
                    'status' => $status,
                    'service_level' => $service,
                    'description' => $description,
                    'weight_kg' => number_format(0.5 + (($seq % 20) * 0.9), 2, '.', ''),
                    'length_cm' => 18 + ($seq % 7) * 7,
                    'width_cm' => 12 + ($seq % 6) * 5,
                    'height_cm' => 8 + ($seq % 5) * 6,
                    'declared_value' => number_format(25 + (($seq * 19) % 1200), 2, '.', ''),
                    'cod_amount' => $seq % 5 === 0 ? number_format(20 + (($seq * 13) % 350), 2, '.', '') : 0,
                    'sender_name' => 'Sender '.$seq,
                    'sender_phone' => '+1 555 '.str_pad((string) (1000 + ($seq % 9000)), 4, '0', STR_PAD_LEFT),
                    'sender_email' => 'sender'.$seq.'@example.test',
                    'sender_address' => (($seq % 200) + 1).' Market Street',
                    'sender_city' => $origin,
                    'sender_postal_code' => str_pad((string) (10000 + ($seq % 90000)), 5, '0', STR_PAD_LEFT),
                    'recipient_name' => 'Recipient '.$seq,
                    'recipient_phone' => '+1 555 '.str_pad((string) (5000 + ($seq % 4000)), 4, '0', STR_PAD_LEFT),
                    'recipient_email' => 'recipient'.$seq.'@example.test',
                    'recipient_address' => (($seq % 300) + 1).' Oak Avenue',
                    'recipient_city' => $destination,
                    'recipient_postal_code' => str_pad((string) (20000 + ($seq % 70000)), 5, '0', STR_PAD_LEFT),
                    'current_location' => $currentLocation,
                    'pickup_at' => $pickupAt,
                    'estimated_delivery_at' => $eta,
                    'delivered_at' => $deliveredAt,
                    'notes' => $seq % 9 === 0 ? 'Handle with care.' : null,
                    'created_at' => $createdAt,
                    'updated_at' => $deliveredAt ?? $createdAt->addHours(random_int(1, 72))->min($end),
                ]);

                $this->seedEvents($team->id, $courier->id, $parcel, $status, $createdAt, $eta, $destination, $hubs, $description, $end);
                $seq++;
            }
        }

        $this->command?->info('Seeded '.($seq - 1).' parcels across the year.');
    }

    /**
     * @return Collection<int, User>
     */
    protected function ensureCouriers(Team $team)
    {
        $names = ['Maya Chen', 'Daniel Okafor', 'Elena Rossi', 'Tomás Vega', 'Priya Singh', 'Liam Carter'];

        return collect($names)->map(function (string $name) use ($team) {
            $courier = User::query()->firstOrCreate(
                ['email' => Str::slug($name).'@meridian.test'],
                ['name' => $name, 'password' => bcrypt('password'), 'email_verified_at' => now()],
            );

            if (! $team->members()->where('users.id', $courier->id)->exists()) {
                $team->members()->attach($courier, ['role' => TeamRole::Member->value]);
            }

            return $courier;
        });
    }

    /**
     * @param  Collection<int, User>  $couriers
     * @return Collection<int, DeliveryRoute>
     */
    protected function ensureRoutes(Team $team, $couriers)
    {
        $definitions = [
            ['code' => 'RT-YR-01', 'name' => 'Austin to Dallas express', 'origin' => 'Austin', 'destination' => 'Dallas', 'vehicle' => 'Van 01', 'status' => RouteStatus::Dispatched, 'courier' => 0],
            ['code' => 'RT-YR-02', 'name' => 'Chicago metro loop', 'origin' => 'Chicago', 'destination' => 'Detroit', 'vehicle' => 'Van 02', 'status' => RouteStatus::Dispatched, 'courier' => 1],
            ['code' => 'RT-YR-03', 'name' => 'Puget Sound same day', 'origin' => 'Seattle', 'destination' => 'Portland', 'vehicle' => 'Cargo bike 07', 'status' => RouteStatus::Planned, 'courier' => 2],
            ['code' => 'RT-YR-04', 'name' => 'South Florida line', 'origin' => 'Miami', 'destination' => 'Orlando', 'vehicle' => 'Box truck 04', 'status' => RouteStatus::Completed, 'courier' => 3],
            ['code' => 'RT-YR-05', 'name' => 'Northeast corridor', 'origin' => 'Boston', 'destination' => 'New York', 'vehicle' => 'Van 03', 'status' => RouteStatus::Planned, 'courier' => 4],
            ['code' => 'RT-YR-06', 'name' => 'West coast shuttle', 'origin' => 'Los Angeles', 'destination' => 'San Diego', 'vehicle' => 'Van 05', 'status' => RouteStatus::Dispatched, 'courier' => 5 % max(1, $couriers->count())],
        ];

        return collect($definitions)->map(function (array $definition) use ($team, $couriers) {
            $courier = $couriers[$definition['courier'] % $couriers->count()];

            return DeliveryRoute::query()->firstOrCreate(
                ['code' => $definition['code']],
                [
                    'team_id' => $team->id,
                    'courier_id' => $courier->id,
                    'name' => $definition['name'],
                    'origin' => $definition['origin'],
                    'destination' => $definition['destination'],
                    'vehicle' => $definition['vehicle'],
                    'status' => $definition['status'],
                    'departure_at' => $definition['status'] === RouteStatus::Planned ? now()->addHours(6) : now()->subHours(5),
                    'completed_at' => $definition['status'] === RouteStatus::Completed ? now()->subHours(2) : null,
                ],
            );
        });
    }

    protected function serviceFor(int $seq): ServiceLevel
    {
        return match ($seq % 10) {
            0 => ServiceLevel::SameDay,
            1, 2, 3 => ServiceLevel::Express,
            default => ServiceLevel::Standard,
        };
    }

    protected function statusFor(CarbonImmutable $createdAt, CarbonImmutable $end, int $seq): ParcelStatus
    {
        $ageDays = $createdAt->diffInDays($end);

        if ($ageDays > 14) {
            // Older parcels: mostly delivered, some exceptions/cancelled.
            return match ($seq % 20) {
                0 => ParcelStatus::Cancelled,
                1, 2 => ParcelStatus::Exception,
                default => ParcelStatus::Delivered,
            };
        }

        if ($ageDays > 7) {
            return match ($seq % 10) {
                0 => ParcelStatus::Exception,
                1 => ParcelStatus::Cancelled,
                2 => ParcelStatus::OutForDelivery,
                3, 4 => ParcelStatus::InTransit,
                default => ParcelStatus::Delivered,
            };
        }

        if ($ageDays > 2) {
            return match ($seq % 10) {
                0 => ParcelStatus::Exception,
                1 => ParcelStatus::Pending,
                2, 3 => ParcelStatus::PickedUp,
                4, 5 => ParcelStatus::InTransit,
                6, 7 => ParcelStatus::OutForDelivery,
                default => ParcelStatus::Delivered,
            };
        }

        // Very recent
        return match ($seq % 8) {
            0 => ParcelStatus::Pending,
            1, 2 => ParcelStatus::PickedUp,
            3, 4 => ParcelStatus::InTransit,
            5, 6 => ParcelStatus::OutForDelivery,
            default => ParcelStatus::Delivered,
        };
    }

    /**
     * @param  array<int, string>  $hubs
     */
    protected function locationFor(ParcelStatus $status, string $destination, array $hubs, int $seq): string
    {
        return match ($status) {
            ParcelStatus::Pending => 'Awaiting pickup',
            ParcelStatus::PickedUp => $hubs[$seq % count($hubs)],
            ParcelStatus::InTransit, ParcelStatus::Exception => $hubs[($seq + 1) % count($hubs)],
            ParcelStatus::OutForDelivery, ParcelStatus::Delivered => $destination,
            ParcelStatus::Cancelled => 'Cancelled at origin',
        };
    }

    /**
     * @param  array<int, string>  $hubs
     */
    protected function seedEvents(
        int $teamId,
        int $courierId,
        Parcel $parcel,
        ParcelStatus $status,
        CarbonImmutable $createdAt,
        CarbonImmutable $eta,
        string $destination,
        array $hubs,
        string $description,
        CarbonImmutable $end,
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
                : array_slice($sequence, 0, (int) array_search($status, $sequence, true) + 1));

        foreach ($reached as $step => $stage) {
            $occurredAt = match ($stage) {
                ParcelStatus::Pending => $createdAt,
                ParcelStatus::PickedUp => $createdAt->addHours(3),
                ParcelStatus::InTransit => $createdAt->addHours(14),
                ParcelStatus::OutForDelivery => $eta->subHours(6),
                ParcelStatus::Delivered => $eta->subHours(2),
                default => $createdAt,
            };

            if ($occurredAt->greaterThan($end)) {
                $occurredAt = $end->subMinutes(10 + $step);
            }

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
                'description' => $stage === ParcelStatus::Pending ? 'Label created for '.$description.'.' : null,
                'occurred_at' => $occurredAt,
            ]);
        }

        if (in_array($status, [ParcelStatus::Exception, ParcelStatus::Cancelled], true)) {
            $occurredAt = $createdAt->addHours(20);
            if ($occurredAt->greaterThan($end)) {
                $occurredAt = $end->subMinutes(5);
            }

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
                'occurred_at' => $occurredAt,
            ]);
        }
    }

    protected function hasReached(ParcelStatus $current, ParcelStatus $milestone): bool
    {
        $order = [
            ParcelStatus::Pending,
            ParcelStatus::PickedUp,
            ParcelStatus::InTransit,
            ParcelStatus::OutForDelivery,
            ParcelStatus::Delivered,
        ];

        $currentIndex = array_search($current, $order, true);
        $milestoneIndex = array_search($milestone, $order, true);

        if ($currentIndex === false || $milestoneIndex === false) {
            return false;
        }

        return $currentIndex >= $milestoneIndex;
    }
}
