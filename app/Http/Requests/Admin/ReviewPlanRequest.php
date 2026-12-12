<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ReviewPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('review', $this->route('plan'));
    }

    public function rules(): array
    {
        return ['admin_note' => ['nullable', 'string', 'max:5000']];
    }
}
