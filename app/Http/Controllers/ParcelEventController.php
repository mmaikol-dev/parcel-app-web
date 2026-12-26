<?php

namespace App\Http\Controllers;

use App\Enums\ParcelStatus;
use App\Http\Requests\Parcels\StoreParcelEventRequest;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ParcelEventController extends Controller
{
    /**
     * Record a scan for a parcel and advance its status.
     */
    public function store(StoreParcelEventRequest $request, Team $currentTeam, Parcel $parcel): RedirectResponse
    {
        abort_unless($parcel->team_id === $currentTeam->id, 404);
        abort_if($parcel->status === ParcelStatus::Cancelled, 422, 'Cancelled parcels cannot be scanned.');

        $data = $request->validated();
        $status = ParcelStatus::from($data['status']);
        abort_unless(
            in_array($status, $parcel->status->allowedNextStatuses(), true),
            422,
            'This scan cannot follow the parcel’s current status.',
        );
        $occurredAt = isset($data['occurred_at']) ? Carbon::parse($data['occurred_at']) : Carbon::now();

        DB::transaction(function () use ($request, $currentTeam, $parcel, $data, $status, $occurredAt): void {
            ParcelEvent::query()->create([
                'team_id' => $currentTeam->id,
                'parcel_id' => $parcel->id,
                'recorded_by' => $request->user()->id,
                'status' => $status,
                'title' => $data['title'] ?? $status->scanTitle(),
                'location' => $data['location'] ?? null,
                'description' => $data['description'] ?? null,
                'occurred_at' => $occurredAt,
            ]);

            $updates = ['status' => $status];

            if (isset($data['location'])) {
                $updates['current_location'] = $data['location'];
            }

            if ($status === ParcelStatus::PickedUp && $parcel->pickup_at === null) {
                $updates['pickup_at'] = $occurredAt;
            }

            if ($status === ParcelStatus::Delivered) {
                $updates['delivered_at'] = $occurredAt;
            }

            $parcel->update($updates);
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Scan recorded: '.$status->label().'.']);

        return to_route('parcels.show', ['current_team' => $currentTeam->slug, 'parcel' => $parcel->id]);
    }
}
