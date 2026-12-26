<?php

namespace App\Models;

use App\Enums\RouteStatus;
use Database\Factories\DeliveryRouteFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $team_id
 * @property int|null $courier_id
 * @property string $code
 * @property string $name
 * @property string $origin
 * @property string $destination
 * @property string|null $vehicle
 * @property RouteStatus $status
 * @property Carbon|null $departure_at
 * @property Carbon|null $completed_at
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Team $team
 * @property-read User|null $courier
 * @property-read Collection<int, Parcel> $parcels
 */
#[Fillable([
    'team_id',
    'courier_id',
    'code',
    'name',
    'origin',
    'destination',
    'vehicle',
    'status',
    'departure_at',
    'completed_at',
    'notes',
])]
class DeliveryRoute extends Model
{
    /** @use HasFactory<DeliveryRouteFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => RouteStatus::class,
            'departure_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Get the team that owns the route.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * Get the courier assigned to the route.
     *
     * @return BelongsTo<User, $this>
     */
    public function courier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'courier_id');
    }

    /**
     * Get the parcels assigned to the route.
     *
     * @return HasMany<Parcel, $this>
     */
    public function parcels(): HasMany
    {
        return $this->hasMany(Parcel::class, 'route_id');
    }

    /**
     * Serialize the route for lists and manifests.
     *
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'origin' => $this->origin,
            'destination' => $this->destination,
            'vehicle' => $this->vehicle,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'statusTone' => $this->status->tone(),
            'courierId' => $this->courier_id,
            'courierName' => $this->courier?->name,
            'departureAt' => $this->departure_at?->toISOString(),
            'completedAt' => $this->completed_at?->toISOString(),
            'notes' => $this->notes,
            'parcelCount' => $this->getAttribute('parcels_count'),
            'deliveredCount' => $this->getAttribute('delivered_parcels'),
        ];
    }

    /**
     * Scope a query to routes belonging to the given team.
     */
    #[Scope]
    protected function forTeam(Builder $query, Team $team): Builder
    {
        return $query->where('team_id', $team->id);
    }
}
