<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\ProjectUpdate */
class ProjectUpdateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_mk' => $this->title_mk,
            'title_en' => $this->title_en,
            'body_mk' => $this->body_mk,
            'body_en' => $this->body_en,
            'published_at' => $this->published_at->toIso8601String(),
            'project' => $this->whenLoaded('project', fn () => ['id' => $this->project->id, 'name' => $this->project->name]),
        ];
    }
}
