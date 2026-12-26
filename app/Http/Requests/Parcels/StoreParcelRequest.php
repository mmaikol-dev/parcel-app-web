<?php

namespace App\Http\Requests\Parcels;

use App\Concerns\AuthorizesTeamRequests;
use App\Enums\ServiceLevel;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreParcelRequest extends FormRequest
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
            'service_level' => ['required', Rule::enum(ServiceLevel::class)],
            'description' => ['nullable', 'string', 'max:255'],
            'weight_kg' => ['nullable', 'numeric', 'min:0.01', 'max:9999'],
            'length_cm' => ['nullable', 'numeric', 'min:0.01', 'max:9999'],
            'width_cm' => ['nullable', 'numeric', 'min:0.01', 'max:9999'],
            'height_cm' => ['nullable', 'numeric', 'min:0.01', 'max:9999'],
            'declared_value' => ['nullable', 'numeric', 'min:0', 'max:999999'],
            'cod_amount' => ['nullable', 'numeric', 'min:0', 'max:999999'],

            'sender_name' => ['required', 'string', 'max:120'],
            'sender_phone' => ['required', 'string', 'max:40'],
            'sender_email' => ['nullable', 'email', 'max:120'],
            'sender_address' => ['required', 'string', 'max:255'],
            'sender_city' => ['required', 'string', 'max:120'],
            'sender_postal_code' => ['nullable', 'string', 'max:20'],

            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_phone' => ['required', 'string', 'max:40'],
            'recipient_email' => ['nullable', 'email', 'max:120'],
            'recipient_address' => ['required', 'string', 'max:255'],
            'recipient_city' => ['required', 'string', 'max:120'],
            'recipient_postal_code' => ['nullable', 'string', 'max:20'],

            'estimated_delivery_at' => ['nullable', 'date'],
            'courier_id' => ['nullable', Rule::exists('team_members', 'user_id')->where('team_id', $teamId)],
            'route_id' => ['nullable', Rule::exists('delivery_routes', 'id')->where('team_id', $teamId)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
