<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class InvestorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'locale' => $this->locale,
            'capital' => $this->capital,
            'is_active' => $this->is_active,
            'is_public' => $this->is_public,
            'plan_status' => $this->whenLoaded('investmentPlan', fn () => $this->investmentPlan?->status->value),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
