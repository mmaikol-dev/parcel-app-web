<?php

namespace App\Http\Controllers;

use App\Enums\ParcelStatus;
use App\Enums\RouteStatus;
use App\Models\DeliveryRoute;
use App\Models\Membership;
use App\Models\Parcel;
use App\Models\Team;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class CourierController extends Controller
{
    /**
     * Display the team's couriers and their current workload.
     */
    public function index(Team $currentTeam): Response
    {
        $parcelStats = Parcel::query()
            ->forTeam($currentTeam)
            ->whereNotNull('courier_id')
            ->selectRaw('
                courier_id,
                COUNT(*) as assigned,
                SUM(CASE WHEN status NOT IN (?, ?) THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as delivered,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as exceptions
            ', [
                ParcelStatus::Delivered->value,
                ParcelStatus::Cancelled->value,
                ParcelStatus::Delivered->value,
                ParcelStatus::Exception->value,
            ])
            ->groupBy('courier_id')
            ->get()
            ->keyBy('courier_id');

        $routeStats = DeliveryRoute::query()
            ->forTeam($currentTeam)
            ->whereNotNull('courier_id')
            ->selectRaw('
                courier_id,
                COUNT(*) as total,
                SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as completed
            ', [RouteStatus::Completed->value])
            ->groupBy('courier_id')
            ->get()
            ->keyBy('courier_id');

        $couriers = $currentTeam->members()
            ->orderBy('name')
            ->get()
            ->map(function (User $member) use ($parcelStats, $routeStats) {
                /** @var Membership $membership */
                $membership = $member->getRelation('pivot');
                $parcels = $parcelStats->get($member->id);
                $routes = $routeStats->get($member->id);

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'role' => $membership->role->value,
                    'roleLabel' => $membership->role->label(),
                    'assigned' => (int) ($parcels->assigned ?? 0),
                    'active' => (int) ($parcels->active ?? 0),
                    'delivered' => (int) ($parcels->delivered ?? 0),
                    'exceptions' => (int) ($parcels->exceptions ?? 0),
                    'routes' => (int) ($routes->total ?? 0),
                    'completedRoutes' => (int) ($routes->completed ?? 0),
                ];
            })
            ->sortByDesc('active')
            ->values()
            ->all();

        return Inertia::render('couriers/index', [
            'couriers' => $couriers,
            'stats' => [
                'total' => count($couriers),
                'activeLoad' => collect($couriers)->sum('active'),
                'delivered' => collect($couriers)->sum('delivered'),
                'exceptions' => collect($couriers)->sum('exceptions'),
            ],
        ]);
    }
}
