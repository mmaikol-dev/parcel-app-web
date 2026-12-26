<?php

namespace App\Concerns;

use App\Models\Team;

trait AuthorizesTeamRequests
{
    /**
     * Determine whether the authenticated user belongs to the current team.
     */
    public function authorize(): bool
    {
        $team = $this->currentTeam();

        return $team instanceof Team && $this->user()?->belongsToTeam($team) === true;
    }

    /**
     * Get the current team from the route.
     */
    protected function currentTeam(): ?Team
    {
        $team = $this->route('current_team');

        return is_string($team) ? Team::where('slug', $team)->first() : $team;
    }
}
