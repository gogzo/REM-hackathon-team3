<?php

namespace App\Http\Resources\Admin;

use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProjectUpdateResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Every editable field of a project. @mixin \App\Models\Project */
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => CategoryResource::make($this->category)),
            'name' => $this->name,
            'location_mk' => $this->location_mk,
            'location_en' => $this->location_en,
            'status' => $this->status->value,
            'invested' => $this->invested,
            'target_value' => $this->target_value,
            'target_return' => $this->target_return,
            'actual_return' => $this->actual_return,
            'progress' => $this->progress,
            'funds_in_use' => $this->funds_in_use,
            'image_url' => $this->image_url,
            'image_credit' => $this->image_credit,
            'description_mk' => $this->description_mk,
            'description_en' => $this->description_en,
            'completed_at' => $this->completed_at?->toDateString(),
            'updates_count' => $this->whenCounted('updates'),
            'updates' => ProjectUpdateResource::collection($this->whenLoaded('updates')),
        ];
    }
}
