<?php

namespace App\Http\Requests\Settings;

use App\Concerns\AuthorizesTeamRequests;
use App\Enums\TeamRole;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SaveSmsIntegrationRequest extends FormRequest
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
            'provider' => ['required', 'in:twilio,africas_talking'],
            'account_sid' => ['exclude_unless:provider,twilio', 'required', 'string', 'max:100'],
            'auth_token' => ['exclude_unless:provider,twilio', 'required', 'string', 'max:10000'],
            'from_number' => ['exclude_unless:provider,twilio', 'nullable', 'required_without:messaging_service_sid', 'string', 'max:40'],
            'messaging_service_sid' => ['exclude_unless:provider,twilio', 'nullable', 'required_without:from_number', 'string', 'max:100'],
            'username' => ['exclude_unless:provider,africas_talking', 'required', 'string', 'max:100'],
            'api_key' => ['exclude_unless:provider,africas_talking', 'required', 'string', 'max:10000'],
            'sender_id' => ['exclude_unless:provider,africas_talking', 'nullable', 'string', 'max:100'],
            'environment' => ['exclude_unless:provider,africas_talking', 'required', 'in:sandbox,production'],
        ];
    }
}
