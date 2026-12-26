<?php

namespace App\Models;

use Database\Factories\ParcelMessageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $team_id
 * @property int $parcel_id
 * @property string $recipient_type
 * @property string $recipient_name
 * @property string $recipient_phone
 * @property string $channel
 * @property string|null $provider
 * @property string $status
 * @property string $body
 * @property string|null $provider_message_id
 * @property string|null $error_message
 * @property Carbon|null $sent_at
 * @property-read Team $team
 * @property-read Parcel $parcel
 */
#[Fillable([
    'team_id',
    'parcel_id',
    'recipient_type',
    'recipient_name',
    'recipient_phone',
    'channel',
    'provider',
    'status',
    'body',
    'provider_message_id',
    'error_message',
    'sent_at',
])]
class ParcelMessage extends Model
{
    /** @use HasFactory<ParcelMessageFactory> */
    use HasFactory;

    /**
     * Get the team that owns the message.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * Get the parcel associated with the message.
     *
     * @return BelongsTo<Parcel, $this>
     */
    public function parcel(): BelongsTo
    {
        return $this->belongsTo(Parcel::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
        ];
    }
}
