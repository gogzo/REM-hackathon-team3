<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Project */
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'location_mk' => $this->location_mk,
            'location_en' => $this->location_en,
            'status' => $this->status->value,
            'invested' => $this->invested,
            'target_value' => $this->target_value,
            'target_return' => $this->target_return,
            'actual_return' => $this->actual_return,
            'realized_value' => $this->realizedValue(),
            'progress' => $this->progress,
            'funds_in_use' => $this->funds_in_use,
            'category_id' => $this->category_id,
            'image_url' => $this->image_url,
            'image_credit' => $this->image_credit,
            'completed_at' => $this->completed_at?->toIso8601String(),
            'category' => $this->whenLoaded('category', fn () => CategoryResource::make($this->category)),
            'description_mk' => $this->when($request->routeIs('portal.projects.show'), $this->description_mk),
            'description_en' => $this->when($request->routeIs('portal.projects.show'), $this->description_en),
            'updates' => ProjectUpdateResource::collection($this->whenLoaded('updates')),
        ];
    }
}
