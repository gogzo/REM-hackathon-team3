<?php

namespace App\Http\Requests\Portal;

use Illuminate\Foundation\Http\FormRequest;

/** One chat message to REM Помошник. Only the text and the page the investor is on; never a user or plan id. */
class AssistantMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Route middleware limits this to investors; the assistant only ever sees the caller's data.
    }

    public function rules(): array
    {
        return [
            'message' => ['required', 'string', 'max:1000'],
            'current_page' => ['nullable', 'string', 'regex:/^(dashboard|plan|projects|project:\d{1,10}|analytics|profile)$/'],
        ];
    }
}
