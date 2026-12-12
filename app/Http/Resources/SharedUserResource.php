<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The signed-in user as shared with every page. Deliberately small: no password, token or capital.
 *
 * @mixin \App\Models\User
 */
class SharedUserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'first_name' => str($this->name)->before(' ')->toString(),
            'email' => $this->email,
            'role' => $this->role?->value,
            'locale' => $this->locale,
        ];
    }
}
