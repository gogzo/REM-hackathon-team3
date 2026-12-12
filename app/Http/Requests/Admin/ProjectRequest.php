<?php

namespace App\Http\Requests\Admin;

use App\Enums\ProjectStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        $completed = $this->input('status') === ProjectStatus::Completed->value;

        return [
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'location_mk' => ['required', 'string', 'max:255'],
            'location_en' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::enum(ProjectStatus::class)],
            'invested' => ['required', 'integer', 'min:0', 'max:4000000000'],
            'target_value' => ['required', 'integer', 'min:0', 'max:4000000000'],
            'target_return' => ['required', 'numeric', 'between:-100,999.99'],
            // Only completed projects have an actual return and a completion date.
            'actual_return' => [$completed ? 'required' : 'prohibited', 'nullable', 'numeric', 'between:-100,999.99'],
            'completed_at' => [$completed ? 'required' : 'prohibited', 'nullable', 'date'],
            'progress' => ['required', 'integer', 'between:0,100'],
            // REM has started using the money: investors can no longer move what they put into this project.
            'funds_in_use' => ['boolean'],
            'image_url' => ['required', 'url:https', 'max:500'],
            'image_credit' => ['nullable', 'string', 'max:255'],
            'description_mk' => ['required', 'string', 'max:5000'],
            'description_en' => ['required', 'string', 'max:5000'],
        ];
    }
}
