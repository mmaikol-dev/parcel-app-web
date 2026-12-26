<?php

namespace App\Http\Controllers;

use App\Enums\ParcelStatus;
use App\Enums\ServiceLevel;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use App\Models\TeamInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $team = $user?->currentTeam;
        $email = strtolower($user->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        $metrics = [
            'total' => 0,
            'active' => 0,
            'inTransit' => 0,
            'outForDelivery' => 0,
            'deliveredToday' => 0,
            'delivered' => 0,
            'exceptions' => 0,
            'codDue' => 0,
            'onTimeRate' => 0,
        ];
        $dailyVolume = [];
        $statusBreakdown = [];
        $recentActivity = [];
        $recentParcels = [];
        $activeRoutes = [];
        $periods = [];
        $channels = [
            ['id' => 'delivered', 'name' => 'Delivered', 'delta' => '0%'],
            ['id' => 'in_transit', 'name' => 'In transit', 'delta' => '0%'],
            ['id' => 'out_for_delivery', 'name' => 'Out for delivery', 'delta' => '0%'],
            ['id' => 'other', 'name' => 'Other', 'delta' => '0%'],
        ];

        if ($team) {
            $metrics = $this->metricsFor($team);
            $dailyVolume = $this->dailyVolumeFor($team);
            $statusBreakdown = $this->statusBreakdownFor($team);
            $recentActivity = $this->recentActivityFor($team);
            $recentParcels = Parcel::query()
                ->forTeam($team)
                ->with(['courier', 'route'])
                ->latest()
                ->limit(6)
                ->get()
                ->map(fn (Parcel $parcel) => $parcel->toSummary())
                ->all();
            $activeRoutes = DeliveryRoute::query()
                ->forTeam($team)
                ->with('courier')
                ->withCount('parcels')
                ->where('status', '!=', 'completed')
                ->latest('departure_at')
                ->limit(4)
                ->get()
                ->map(fn (DeliveryRoute $route) => $route->toSummary())
                ->all();
            [$periods, $channels] = $this->bentoDataFor($team);
        }

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'metrics' => $metrics,
            'dailyVolume' => $dailyVolume,
            'statusBreakdown' => $statusBreakdown,
            'recentActivity' => $recentActivity,
            'recentParcels' => $recentParcels,
            'activeRoutes' => $activeRoutes,
            'bentoPeriods' => $periods,
            'bentoChannels' => $channels,
            'serviceOptions' => ServiceLevel::options(),
        ]);
    }

    /**
     * Calculate headline operational metrics in a single aggregate query.
     *
     * @return array<string, int|float>
     */
    protected function metricsFor(Team $team): array
    {
        $row = Parcel::query()
            ->forTeam($team)
            ->selectRaw('
                COUNT(*) as total,
                SUM(CASE WHEN status NOT IN (?, ?) THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status IN (?, ?) THEN 1 ELSE 0 END) as in_transit,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as out_for_delivery,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as delivered,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as exceptions,
                SUM(CASE WHEN status = ? AND date(delivered_at) = date(?) THEN 1 ELSE 0 END) as delivered_today,
                SUM(CASE WHEN status = ? AND delivered_at <= estimated_delivery_at THEN 1 ELSE 0 END) as on_time,
                COALESCE(SUM(CASE WHEN status NOT IN (?, ?) THEN cod_amount ELSE 0 END), 0) as cod_due
            ', [
                ParcelStatus::Delivered->value,
                ParcelStatus::Cancelled->value,
                ParcelStatus::PickedUp->value,
                ParcelStatus::InTransit->value,
                ParcelStatus::OutForDelivery->value,
                ParcelStatus::Delivered->value,
                ParcelStatus::Exception->value,
                ParcelStatus::Delivered->value,
                now()->toDateString(),
                ParcelStatus::Delivered->value,
                ParcelStatus::Delivered->value,
                ParcelStatus::Cancelled->value,
            ])
            ->first();

        $total = (int) ($row->total ?? 0);
        $delivered = (int) ($row->delivered ?? 0);

        return [
            'total' => $total,
            'active' => (int) ($row->active ?? 0),
            'inTransit' => (int) ($row->in_transit ?? 0),
            'outForDelivery' => (int) ($row->out_for_delivery ?? 0),
            'deliveredToday' => (int) ($row->delivered_today ?? 0),
            'delivered' => $delivered,
            'exceptions' => (int) ($row->exceptions ?? 0),
            'codDue' => (float) ($row->cod_due ?? 0),
            'onTimeRate' => $delivered > 0 ? round(((int) ($row->on_time ?? 0) / $delivered) * 100, 1) : 0,
        ];
    }

    /**
     * Get 14 days of parcel intake for the volume chart.
     *
     * @return array<int, array{key: string, label: string, title: string, value: int}>
     */
    protected function dailyVolumeFor(Team $team): array
    {
        $counts = Parcel::query()
            ->forTeam($team)
            ->where('created_at', '>=', now()->subDays(13)->startOfDay())
            ->selectRaw('date(created_at) as day, COUNT(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        return collect(range(13, 0))
            ->map(function (int $offset) use ($counts) {
                $date = now()->subDays($offset);
                $key = $date->toDateString();

                return [
                    'key' => $key,
                    'label' => $date->format('j M'),
                    'title' => $date->format('l j F'),
                    'value' => (int) ($counts[$key] ?? 0),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Get parcel counts grouped by status for the donut chart.
     *
     * @return array<int, array{id: string, label: string, value: int}>
     */
    protected function statusBreakdownFor(Team $team): array
    {
        return collect(ParcelStatus::cases())
            ->mapWithKeys(fn (ParcelStatus $status) => [$status->value => 0])
            ->merge(
                Parcel::query()
                    ->forTeam($team)
                    ->selectRaw('status, COUNT(*) as total')
                    ->groupBy('status')
                    ->pluck('total', 'status'),
            )
            ->map(fn (int|string $value, string $status) => [
                'id' => $status,
                'label' => ParcelStatus::from($status)->label(),
                'value' => (int) $value,
            ])
            ->values()
            ->all();
    }

    /**
     * Get the latest tracking scans for the live feed.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function recentActivityFor(Team $team): array
    {
        return ParcelEvent::query()
            ->where('team_id', $team->id)
            ->with('parcel')
            ->latest('occurred_at')
            ->limit(7)
            ->get()
            ->map(fn (ParcelEvent $event) => [
                'id' => (string) $event->id,
                'trackingNumber' => $event->parcel->tracking_number,
                'status' => $event->status->value,
                'category' => $event->status->label(),
                'title' => $event->title,
                'location' => $event->location,
                'occurredAt' => $event->occurred_at->toISOString(),
            ])
            ->all();
    }

    /**
     * Build period snapshots and channel shares for the metric bento.
     *
     * @return array{0: array<int, array<string, mixed>>, 1: array<int, array<string, mixed>>}
     */
    protected function bentoDataFor(Team $team): array
    {
        $totalAll = Parcel::query()->forTeam($team)->count();

        $statusCounts = collect($this->statusBreakdownFor($team))->mapWithKeys(
            fn (array $row) => [$row['id'] => $row['value']],
        );
        $delivered = (int) ($statusCounts[ParcelStatus::Delivered->value] ?? 0);
        $inTransit = (int) ($statusCounts[ParcelStatus::InTransit->value] ?? 0)
            + (int) ($statusCounts[ParcelStatus::PickedUp->value] ?? 0);
        $outForDelivery = (int) ($statusCounts[ParcelStatus::OutForDelivery->value] ?? 0);
        $other = max(0, $totalAll - $delivered - $inTransit - $outForDelivery);

        $share = fn (int $count) => $totalAll > 0 ? (int) round(($count / $totalAll) * 100) : 0;
        $shares = [$share($delivered), $share($inTransit), $share($outForDelivery), $share($other)];
        $shares[3] = max(0, 100 - array_sum(array_slice($shares, 0, 3)));

        $periods = collect([7, 30, 90])
            ->map(function (int $days) use ($team, $totalAll, $shares) {
                $since = now()->subDays($days - 1)->startOfDay();
                $counts = Parcel::query()
                    ->forTeam($team)
                    ->where('created_at', '>=', $since)
                    ->selectRaw('
                        COUNT(*) as total,
                        SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as delivered,
                        SUM(CASE WHEN status = ? AND delivered_at <= estimated_delivery_at THEN 1 ELSE 0 END) as on_time
                    ', [ParcelStatus::Delivered->value, ParcelStatus::Delivered->value])
                    ->first();

                $windowTotal = (int) ($counts->total ?? 0);
                $windowDelivered = (int) ($counts->delivered ?? 0);
                $windowOnTime = (int) ($counts->on_time ?? 0);
                $previousTotal = $totalAll - $windowTotal;
                $change = $previousTotal > 0
                    ? round((($windowTotal - $previousTotal) / $previousTotal) * 100, 1)
                    : ($windowTotal > 0 ? 100 : 0);

                return [
                    'id' => $days.'d',
                    'label' => $days.'d',
                    'headlineValue' => $windowTotal,
                    'headlineLabel' => 'Parcels booked',
                    'changeLabel' => ($change >= 0 ? '+' : '').$change.'% vs earlier volume',
                    'secondaryStats' => [
                        ['label' => 'Delivered', 'value' => $windowDelivered],
                        ['label' => 'On-time rate', 'value' => $windowDelivered > 0 ? round(($windowOnTime / $windowDelivered) * 100, 1) : 0, 'suffix' => '%', 'decimals' => 1],
                    ],
                    'channelShares' => $shares,
                ];
            })
            ->all();

        $channelNames = ['Delivered', 'In transit', 'Out for delivery', 'Other'];

        $channels = collect($shares)
            ->map(fn (int $share, int $index) => [
                'id' => ['delivered', 'in_transit', 'out_for_delivery', 'other'][$index],
                'name' => $channelNames[$index],
                'delta' => $share.'% of fleet',
            ])
            ->all();

        return [$periods, $channels];
    }
}
