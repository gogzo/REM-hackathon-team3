<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Category */
class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name_mk' => $this->name_mk,
            'name_en' => $this->name_en,
            'short_mk' => $this->short_mk,
            'short_en' => $this->short_en,
            'historical_return' => (float) $this->historical_return,
            'icon' => $this->icon,
            'sort_order' => $this->sort_order,
            'is_active' => $this->is_active,
            'projects_count' => $this->whenCounted('projects'),
        ];
    }
}
