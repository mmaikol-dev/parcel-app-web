<?php

namespace App\Models;

use App\Enums\ParcelStatus;
use Database\Factories\ParcelEventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $team_id
 * @property int $parcel_id
 * @property int|null $recorded_by
 * @property ParcelStatus $status
 * @property string $title
 * @property string|null $location
 * @property string|null $description
 * @property Carbon $occurred_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Parcel $parcel
 * @property-read User|null $recorder
 */
#[Fillable([
    'team_id',
    'parcel_id',
    'recorded_by',
    'status',
    'title',
    'location',
    'description',
    'occurred_at',
])]
class ParcelEvent extends Model
{
    /** @use HasFactory<ParcelEventFactory> */
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ParcelStatus::class,
            'occurred_at' => 'datetime',
        ];
    }

    /**
     * Get the parcel this event belongs to.
     *
     * @return BelongsTo<Parcel, $this>
     */
    public function parcel(): BelongsTo
    {
        return $this->belongsTo(Parcel::class);
    }

    /**
     * Get the user who recorded the scan.
     *
     * @return BelongsTo<User, $this>
     */
    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
