<?php

namespace App\Http\Requests\Routes;

use App\Concerns\AuthorizesTeamRequests;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDeliveryRouteRequest extends FormRequest
{
    use AuthorizesTeamRequests;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $team = $this->currentTeam();

        return [
            'code' => [
                'required',
                'string',
                'max:32',
                Rule::unique('delivery_routes', 'code')->where('team_id', $team?->id),
            ],
            'name' => ['required', 'string', 'max:120'],
            'origin' => ['required', 'string', 'max:120'],
            'destination' => ['required', 'string', 'max:120'],
            'vehicle' => ['nullable', 'string', 'max:60'],
            'courier_id' => ['nullable', Rule::exists('team_members', 'user_id')->where('team_id', $team?->id)],
            'departure_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
