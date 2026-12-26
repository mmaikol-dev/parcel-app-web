<?php

namespace App\Http\Controllers;

use App\Enums\ParcelStatus;
use App\Enums\ServiceLevel;
use App\Http\Requests\Parcels\AssignParcelRequest;
use App\Http\Requests\Parcels\StoreParcelRequest;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use App\Services\Messaging\ParcelCreationNotifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ParcelController extends Controller
{
    /**
     * Display a filtered list of parcels for the current team.
     */
    public function index(Request $request, Team $currentTeam): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
            'service' => (string) $request->query('service', ''),
            'courier' => (string) $request->query('courier', ''),
        ];

        $query = Parcel::query()
            ->forTeam($currentTeam)
            ->with(['courier', 'route'])
            ->search($filters['q'] !== '' ? $filters['q'] : null)
            ->when(ParcelStatus::tryFrom($filters['status']), fn ($query, ParcelStatus $status) => $query->withStatus($status))
            ->when(ServiceLevel::tryFrom($filters['service']), fn ($query, ServiceLevel $level) => $query->where('service_level', $level->value))
            ->when($filters['courier'] !== '', fn ($query) => $query->where('courier_id', (int) $filters['courier']))
            ->latest();

        $parcels = (clone $query)->limit(150)->get()->map(fn (Parcel $parcel) => $parcel->toSummary())->all();
        $total = $query->count();

        $statusCounts = Parcel::query()
            ->forTeam($currentTeam)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('parcels/index', [
            'parcels' => $parcels,
            'total' => $total,
            'filters' => $filters,
            'statusCounts' => collect(ParcelStatus::cases())
                ->mapWithKeys(fn (ParcelStatus $status) => [$status->value => (int) ($statusCounts[$status->value] ?? 0)])
                ->all(),
            'statusOptions' => ParcelStatus::options(),
            'serviceOptions' => ServiceLevel::options(),
            'couriers' => $this->teamCouriers($currentTeam),
            'routes' => $this->teamRoutes($currentTeam),
        ]);
    }

    /**
     * Resolve a scanned tracking number within the current team.
     */
    public function lookup(Request $request, Team $currentTeam): \Illuminate\Http\JsonResponse
    {
        $code = strtoupper(trim((string) $request->query('code', '')));

        $parcel = $code === ''
            ? null
            : Parcel::query()
                ->forTeam($currentTeam)
                ->where('tracking_number', $code)
                ->first();

        return response()->json([
            'parcel' => $parcel ? [
                'id' => $parcel->id,
                'trackingNumber' => $parcel->tracking_number,
                'statusLabel' => $parcel->status->label(),
                'statusTone' => $parcel->status->tone(),
                'senderCity' => $parcel->sender_city,
                'recipientCity' => $parcel->recipient_city,
                'nextStatus' => $parcel->status->next()?->value,
                'nextStatusLabel' => $parcel->status->next()?->label(),
                'currentLocation' => $parcel->current_location,
                'canScan' => ! $parcel->status->isTerminal(),
            ] : null,
        ]);
    }

    /**
     * Show the form for creating a new parcel.
     */
    public function create(Team $currentTeam): Response
    {
        return Inertia::render('parcels/create', [
            'serviceOptions' => ServiceLevel::options(),
            'couriers' => $this->teamCouriers($currentTeam),
            'routes' => $this->teamRoutes($currentTeam),
            'defaultDeliveryAt' => now()->addDays(ServiceLevel::Standard->deliveryDays() + 1)->setTime(17, 0)->toISOString(),
        ]);
    }

    /**
     * Store a newly created parcel and its first tracking scan.
     */
    public function store(
        StoreParcelRequest $request,
        Team $currentTeam,
        ParcelCreationNotifier $notifier,
    ): RedirectResponse {
        $data = $request->validated();
        $serviceLevel = ServiceLevel::from($data['service_level']);

        $parcel = Parcel::query()->create([
            ...$data,
            'team_id' => $currentTeam->id,
            'created_by' => $request->user()->id,
            'status' => ParcelStatus::Pending->value,
            'estimated_delivery_at' => $data['estimated_delivery_at'] ?? now()->addDays($serviceLevel->deliveryDays() + 1)->setTime(17, 0),
            'cod_amount' => $data['cod_amount'] ?? 0,
            'current_location' => $data['sender_city'],
        ]);

        ParcelEvent::query()->create([
            'team_id' => $currentTeam->id,
            'parcel_id' => $parcel->id,
            'recorded_by' => $request->user()->id,
            'status' => ParcelStatus::Pending,
            'title' => ParcelStatus::Pending->scanTitle(),
            'location' => $parcel->sender_city,
            'description' => 'Awaiting pickup from sender.',
            'occurred_at' => Carbon::now(),
        ]);

        $notifier->send($parcel);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Parcel '.$parcel->tracking_number.' created.']);

        return to_route('parcels.show', ['current_team' => $currentTeam->slug, 'parcel' => $parcel->id]);
    }

    /**
     * Display the parcel's route, scans and shipping details.
     */
    public function show(Team $currentTeam, Parcel $parcel): Response
    {
        abort_unless($parcel->team_id === $currentTeam->id, 404);

        $parcel->load(['courier', 'route', 'events.recorder', 'messages']);

        return Inertia::render('parcels/show', [
            'parcel' => $parcel->toDetail(),
            'notifications' => $parcel->messages->map(fn ($message) => [
                'id' => $message->id,
                'recipientType' => $message->recipient_type,
                'recipientName' => $message->recipient_name,
                'recipientPhone' => $message->recipient_phone,
                'channel' => $message->channel,
                'provider' => $message->provider,
                'status' => $message->status,
                'errorMessage' => $message->error_message,
                'sentAt' => $message->sent_at?->toISOString(),
            ])->values()->all(),
            'statusOptions' => ParcelStatus::options(),
            'couriers' => $this->teamCouriers($currentTeam),
            'routes' => $this->teamRoutes($currentTeam),
        ]);
    }

    /**
     * Display a printable shipping label for the parcel.
     */
    public function label(Team $currentTeam, Parcel $parcel): Response
    {
        abort_unless($parcel->team_id === $currentTeam->id, 404);

        return Inertia::render('parcels/label', [
            'parcel' => $parcel->toDetail(),
        ]);
    }

    /**
     * Assign a courier and route to the parcel.
     */
    public function assign(AssignParcelRequest $request, Team $currentTeam, Parcel $parcel): RedirectResponse
    {
        abort_unless($parcel->team_id === $currentTeam->id, 404);

        $data = $request->validated();

        if (array_key_exists('courier_id', $data)) {
            $parcel->courier_id = $data['courier_id'];
        }

        if (array_key_exists('route_id', $data)) {
            $parcel->route_id = $data['route_id'];
        }

        if (array_key_exists('estimated_delivery_at', $data)) {
            $parcel->estimated_delivery_at = $data['estimated_delivery_at'];
        }

        $parcel->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Parcel assignment updated.']);

        return to_route('parcels.show', ['current_team' => $currentTeam->slug, 'parcel' => $parcel->id]);
    }

    /**
     * Cancel a parcel that has not yet entered transit.
     */
    public function cancel(Request $request, Team $currentTeam, Parcel $parcel): RedirectResponse
    {
        abort_unless($parcel->team_id === $currentTeam->id, 404);
        abort_unless($parcel->status->canCancel(), 422, 'This parcel can no longer be cancelled.');

        $parcel->update(['status' => ParcelStatus::Cancelled]);

        ParcelEvent::query()->create([
            'team_id' => $currentTeam->id,
            'parcel_id' => $parcel->id,
            'recorded_by' => $request->user()->id,
            'status' => ParcelStatus::Cancelled,
            'title' => ParcelStatus::Cancelled->scanTitle(),
            'location' => $parcel->current_location,
            'occurred_at' => Carbon::now(),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Parcel '.$parcel->tracking_number.' cancelled.']);

        return to_route('parcels.show', ['current_team' => $currentTeam->slug, 'parcel' => $parcel->id]);
    }

    /**
     * Get team members available for courier assignment.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function teamCouriers(Team $currentTeam): array
    {
        return $currentTeam->members()
            ->orderBy('name')
            ->get(['users.id', 'users.name', 'users.email'])
            ->map(fn ($member) => ['id' => $member->id, 'name' => $member->name, 'email' => $member->email])
            ->all();
    }

    /**
     * Get the team's delivery routes for assignment filters.
     *
     * @return array<int, array<string, mixed>>
     */
    protected function teamRoutes(Team $currentTeam): array
    {
        return DeliveryRoute::query()
            ->forTeam($currentTeam)
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'status'])
            ->map(fn (DeliveryRoute $route) => [
                'id' => $route->id,
                'code' => $route->code,
                'name' => $route->name,
                'status' => $route->status->value,
            ])
            ->all();
    }
}
