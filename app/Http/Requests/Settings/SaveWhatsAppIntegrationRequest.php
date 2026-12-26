<?php

namespace App\Http\Requests\Settings;

use App\Concerns\AuthorizesTeamRequests;
use App\Enums\TeamRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SaveWhatsAppIntegrationRequest extends FormRequest
{
    use AuthorizesTeamRequests;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $team = $this->currentTeam();

        return $team !== null
            && $this->user()?->teamRole($team)?->isAtLeast(TeamRole::Admin) === true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'business_account_id' => ['required', 'string', 'max:100'],
            'phone_number_id' => ['required', 'string', 'max:100'],
            'template_name' => ['required', 'string', 'alpha_dash', 'max:100'],
            'template_language' => ['required', 'string', 'max:20'],
            'access_token' => ['required', 'string', 'max:10000'],
            'app_secret' => ['required', 'string', 'max:500'],
            'webhook_verify_token' => ['required', 'string', 'max:500'],
        ];
    }
}
