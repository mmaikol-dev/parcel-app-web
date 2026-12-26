<?php

namespace App\Models;

use App\Enums\ParcelStatus;
use App\Enums\ServiceLevel;
use Database\Factories\ParcelFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $team_id
 * @property int|null $route_id
 * @property int|null $courier_id
 * @property int|null $created_by
 * @property string $tracking_number
 * @property ParcelStatus $status
 * @property ServiceLevel $service_level
 * @property string|null $description
 * @property float|null $weight_kg
 * @property float|null $length_cm
 * @property float|null $width_cm
 * @property float|null $height_cm
 * @property float|null $declared_value
 * @property float $cod_amount
 * @property string $sender_name
 * @property string $sender_phone
 * @property string|null $sender_email
 * @property string $sender_address
 * @property string $sender_city
 * @property string|null $sender_postal_code
 * @property string $recipient_name
 * @property string $recipient_phone
 * @property string|null $recipient_email
 * @property string $recipient_address
 * @property string $recipient_city
 * @property string|null $recipient_postal_code
 * @property string|null $current_location
 * @property Carbon|null $pickup_at
 * @property Carbon|null $estimated_delivery_at
 * @property Carbon|null $delivered_at
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Team $team
 * @property-read DeliveryRoute|null $route
 * @property-read User|null $courier
 * @property-read User|null $creator
 * @property-read Collection<int, ParcelEvent> $events
 * @property-read Collection<int, ParcelMessage> $messages
 */
#[Fillable([
    'team_id',
    'route_id',
    'courier_id',
    'created_by',
    'tracking_number',
    'status',
    'service_level',
    'description',
    'weight_kg',
    'length_cm',
    'width_cm',
    'height_cm',
    'declared_value',
    'cod_amount',
    'sender_name',
    'sender_phone',
    'sender_email',
    'sender_address',
    'sender_city',
    'sender_postal_code',
    'recipient_name',
    'recipient_phone',
    'recipient_email',
    'recipient_address',
    'recipient_city',
    'recipient_postal_code',
    'current_location',
    'pickup_at',
    'estimated_delivery_at',
    'delivered_at',
    'notes',
])]
class Parcel extends Model
{
    /** @use HasFactory<ParcelFactory> */
    use HasFactory;

    /**
     * Bootstrap the model and its traits.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Parcel $parcel): void {
            if (empty($parcel->tracking_number)) {
                $parcel->tracking_number = static::generateTrackingNumber();
            }
        });
    }

    /**
     * Generate a unique tracking number.
     */
    public static function generateTrackingNumber(): string
    {
        do {
            $number = 'MP-'.now()->format('y').'-'.Str::upper(Str::random(6));
        } while (static::where('tracking_number', $number)->exists());

        return $number;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ParcelStatus::class,
            'service_level' => ServiceLevel::class,
            'weight_kg' => 'decimal:2',
            'length_cm' => 'decimal:2',
            'width_cm' => 'decimal:2',
            'height_cm' => 'decimal:2',
            'declared_value' => 'decimal:2',
            'cod_amount' => 'decimal:2',
            'pickup_at' => 'datetime',
            'estimated_delivery_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    /**
     * Get the team that owns the parcel.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * Get the route assigned to the parcel.
     *
     * @return BelongsTo<DeliveryRoute, $this>
     */
    public function route(): BelongsTo
    {
        return $this->belongsTo(DeliveryRoute::class);
    }

    /**
     * Get the courier assigned to the parcel.
     *
     * @return BelongsTo<User, $this>
     */
    public function courier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'courier_id');
    }

    /**
     * Get the user who created the parcel.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the tracking events for the parcel, newest first.
     *
     * @return HasMany<ParcelEvent, $this>
     */
    public function events(): HasMany
    {
        return $this->hasMany(ParcelEvent::class)->latest('occurred_at');
    }

    /**
     * Get the notifications sent for this parcel.
     *
     * @return HasMany<ParcelMessage, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(ParcelMessage::class)->latest();
    }

    /**
     * Serialize the parcel for operational tables and lists.
     *
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        return [
            'id' => $this->id,
            'trackingNumber' => $this->tracking_number,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'statusTone' => $this->status->tone(),
            'stage' => $this->status->stage(),
            'serviceLevel' => $this->service_level->value,
            'serviceLabel' => $this->service_level->label(),
            'description' => $this->description,
            'weightKg' => $this->weight_kg,
            'codAmount' => $this->cod_amount,
            'senderName' => $this->sender_name,
            'senderCity' => $this->sender_city,
            'recipientName' => $this->recipient_name,
            'recipientCity' => $this->recipient_city,
            'recipientAddress' => $this->recipient_address,
            'recipientPhone' => $this->recipient_phone,
            'courierId' => $this->courier_id,
            'courierName' => $this->courier?->name,
            'routeId' => $this->route_id,
            'routeCode' => $this->route?->code,
            'currentLocation' => $this->current_location,
            'pickupAt' => $this->pickup_at?->toISOString(),
            'estimatedDeliveryAt' => $this->estimated_delivery_at?->toISOString(),
            'deliveredAt' => $this->delivered_at?->toISOString(),
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }

    /**
     * Serialize the parcel with its full address details and tracking history.
     *
     * @return array<string, mixed>
     */
    public function toDetail(): array
    {
        return [
            ...$this->toSummary(),
            'senderPhone' => $this->sender_phone,
            'senderEmail' => $this->sender_email,
            'senderAddress' => $this->sender_address,
            'senderPostalCode' => $this->sender_postal_code,
            'recipientPhone' => $this->recipient_phone,
            'recipientEmail' => $this->recipient_email,
            'recipientPostalCode' => $this->recipient_postal_code,
            'lengthCm' => $this->length_cm,
            'widthCm' => $this->width_cm,
            'heightCm' => $this->height_cm,
            'declaredValue' => $this->declared_value,
            'notes' => $this->notes,
            'canCancel' => $this->status->canCancel(),
            'nextStatus' => $this->status->next()?->value,
            'nextStatusLabel' => $this->status->next()?->label(),
            'allowedNextStatuses' => array_map(
                fn (ParcelStatus $status) => $status->value,
                $this->status->allowedNextStatuses(),
            ),
            'events' => $this->events->map(fn (ParcelEvent $event) => [
                'id' => $event->id,
                'status' => $event->status->value,
                'statusLabel' => $event->status->label(),
                'statusTone' => $event->status->tone(),
                'title' => $event->title,
                'location' => $event->location,
                'description' => $event->description,
                'occurredAt' => $event->occurred_at->toISOString(),
                'recorderName' => $event->recorder?->name,
            ])->values()->all(),
        ];
    }

    /**
     * Serialize only the customer-safe fields for public tracking.
     *
     * @return array<string, mixed>
     */
    public function toPublicTracking(): array
    {
        return [
            'trackingNumber' => $this->tracking_number,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'statusTone' => $this->status->tone(),
            'stage' => $this->status->stage(),
            'serviceLabel' => $this->service_level->label(),
            'originCity' => $this->sender_city,
            'destinationCity' => $this->recipient_city,
            'currentLocation' => $this->current_location,
            'estimatedDeliveryAt' => $this->estimated_delivery_at?->toISOString(),
            'deliveredAt' => $this->delivered_at?->toISOString(),
            'events' => $this->events->map(fn (ParcelEvent $event) => [
                'id' => $event->id,
                'status' => $event->status->value,
                'title' => $event->title,
                'location' => $event->location,
                'occurredAt' => $event->occurred_at->toISOString(),
            ])->values()->all(),
        ];
    }

    /**
     * Scope a query to parcels belonging to the given team.
     */
    #[Scope]
    protected function forTeam(Builder $query, Team $team): Builder
    {
        return $query->where('team_id', $team->id);
    }

    /**
     * Scope a query to parcels matching a status.
     */
    #[Scope]
    protected function withStatus(Builder $query, ParcelStatus $status): Builder
    {
        return $query->where('status', $status->value);
    }

    /**
     * Scope a query to parcels matching a tracking number, recipient or city.
     */
    #[Scope]
    protected function search(Builder $query, ?string $term): Builder
    {
        if ($term === null || trim($term) === '') {
            return $query;
        }

        $like = '%'.trim($term).'%';

        return $query->where(function (Builder $query) use ($like) {
            $query->where('tracking_number', 'like', $like)
                ->orWhere('recipient_name', 'like', $like)
                ->orWhere('sender_name', 'like', $like)
                ->orWhere('recipient_city', 'like', $like)
                ->orWhere('recipient_address', 'like', $like);
        });
    }
}
