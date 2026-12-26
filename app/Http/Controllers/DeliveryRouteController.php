<?php

namespace App\Http\Controllers;

use App\Enums\RouteStatus;
use App\Http\Requests\Routes\StoreDeliveryRouteRequest;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\Team;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryRouteController extends Controller
{
    /**
     * Display the team's delivery routes and manifests.
     */
    public function index(Team $currentTeam): Response
    {
        $routes = DeliveryRoute::query()
            ->forTeam($currentTeam)
            ->with('courier')
            ->withCount([
                'parcels',
                'parcels as delivered_parcels' => fn ($query) => $query->where('status', 'delivered'),
            ])
            ->latest('departure_at')
            ->get()
            ->map(fn (DeliveryRoute $route) => $route->toSummary())
            ->all();

        $stats = [
            'total' => count($routes),
            'dispatched' => collect($routes)->where('status', RouteStatus::Dispatched->value)->count(),
            'planned' => collect($routes)->where('status', RouteStatus::Planned->value)->count(),
            'parcels' => collect($routes)->sum('parcelCount'),
        ];

        return Inertia::render('routes/index', [
            'routes' => $routes,
            'stats' => $stats,
            'couriers' => $currentTeam->members()->orderBy('name')->get(['users.id', 'users.name', 'users.email'])
                ->map(fn ($member) => ['id' => $member->id, 'name' => $member->name, 'email' => $member->email])
                ->all(),
            'statusOptions' => RouteStatus::options(),
        ]);
    }

    /**
     * Show the form for creating a delivery route.
     */
    public function create(Team $currentTeam): Response
    {
        return Inertia::render('routes/create', [
            'couriers' => $currentTeam->members()->orderBy('name')->get(['users.id', 'users.name', 'users.email'])
                ->map(fn ($member) => ['id' => $member->id, 'name' => $member->name, 'email' => $member->email])
                ->all(),
            'suggestedCode' => 'RT-'.strtoupper(substr($currentTeam->slug, 0, 3)).'-'.str_pad((string) (DeliveryRoute::query()->forTeam($currentTeam)->count() + 1), 2, '0', STR_PAD_LEFT),
            'defaultDepartureAt' => now()->addDay()->setTime(7, 0)->toISOString(),
        ]);
    }

    /**
     * Store a newly created delivery route.
     */
    public function store(StoreDeliveryRouteRequest $request, Team $currentTeam): RedirectResponse
    {
        $route = DeliveryRoute::query()->create([
            ...$request->validated(),
            'team_id' => $currentTeam->id,
            'status' => RouteStatus::Planned,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Route '.$route->code.' created.']);

        return to_route('routes.show', ['current_team' => $currentTeam->slug, 'delivery_route' => $route->id]);
    }

    /**
     * Display the route's manifest and assigned parcels.
     */
    public function show(Team $currentTeam, DeliveryRoute $deliveryRoute): Response
    {
        abort_unless($deliveryRoute->team_id === $currentTeam->id, 404);

        $deliveryRoute->load([
            'courier',
            'parcels' => fn ($query) => $query->where('team_id', $currentTeam->id)->with('courier'),
        ]);

        $parcels = $deliveryRoute->parcels
            ->map(fn (Parcel $parcel) => $parcel->toSummary())
            ->values()
            ->all();

        $delivered = collect($parcels)->where('status', 'delivered')->count();

        return Inertia::render('routes/show', [
            'route' => [
                ...$deliveryRoute->toSummary(),
                'parcelCount' => count($parcels),
                'deliveredCount' => $delivered,
                'progress' => count($parcels) > 0 ? (int) round(($delivered / count($parcels)) * 100) : 0,
                'parcels' => $parcels,
            ],
        ]);
    }

    /**
     * Dispatch a planned route.
     */
    public function dispatch(Team $currentTeam, DeliveryRoute $deliveryRoute): RedirectResponse
    {
        abort_unless($deliveryRoute->team_id === $currentTeam->id, 404);
        abort_unless($deliveryRoute->status === RouteStatus::Planned, 422, 'Only planned routes can be dispatched.');

        $deliveryRoute->update([
            'status' => RouteStatus::Dispatched,
            'departure_at' => Carbon::now(),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Route '.$deliveryRoute->code.' dispatched.']);

        return to_route('routes.show', ['current_team' => $currentTeam->slug, 'delivery_route' => $deliveryRoute->id]);
    }

    /**
     * Mark a dispatched route as completed.
     */
    public function complete(Team $currentTeam, DeliveryRoute $deliveryRoute): RedirectResponse
    {
        abort_unless($deliveryRoute->team_id === $currentTeam->id, 404);
        abort_unless($deliveryRoute->status === RouteStatus::Dispatched, 422, 'Only dispatched routes can be completed.');

        $deliveryRoute->update([
            'status' => RouteStatus::Completed,
            'completed_at' => Carbon::now(),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Route '.$deliveryRoute->code.' completed.']);

        return to_route('routes.show', ['current_team' => $currentTeam->slug, 'delivery_route' => $deliveryRoute->id]);
    }
}
