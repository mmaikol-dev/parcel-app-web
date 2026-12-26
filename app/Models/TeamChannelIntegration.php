<?php

namespace App\Models;

use Database\Factories\TeamChannelIntegrationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $team_id
 * @property string $channel
 * @property string $provider
 * @property array<string, string>|null $credentials
 * @property Carbon|null $configured_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Team $team
 */
#[Fillable(['team_id', 'channel', 'provider', 'credentials', 'configured_at'])]
class TeamChannelIntegration extends Model
{
    /** @use HasFactory<TeamChannelIntegrationFactory> */
    use HasFactory;

    /**
     * Get the team that owns the integration.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'credentials' => 'encrypted:array',
            'configured_at' => 'datetime',
        ];
    }
}
