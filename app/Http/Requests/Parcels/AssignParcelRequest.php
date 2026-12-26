<?php

namespace App\Http\Requests\Parcels;

use App\Concerns\AuthorizesTeamRequests;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignParcelRequest extends FormRequest
{
    use AuthorizesTeamRequests;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $teamId = $this->currentTeam()?->id;

        return [
            'courier_id' => ['nullable', Rule::exists('team_members', 'user_id')->where('team_id', $teamId)],
            'route_id' => ['nullable', Rule::exists('delivery_routes', 'id')->where('team_id', $teamId)],
            'estimated_delivery_at' => ['nullable', 'date'],
        ];
    }
}
