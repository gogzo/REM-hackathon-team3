<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id', 'name', 'location', 'status', 'invested', 'target_value',
        'target_return', 'actual_return', 'progress', 'image_url', 'image_credit',
        'description_mk', 'description_en', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => ProjectStatus::class,
            'invested' => 'integer',
            'target_value' => 'integer',
            'target_return' => 'float',
            'actual_return' => 'float',
            'progress' => 'integer',
            'completed_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function updates(): HasMany
    {
        return $this->hasMany(ProjectUpdate::class)->orderByDesc('published_at');
    }

    public function scopeStatus(Builder $query, ProjectStatus $status): void
    {
        $query->where('status', $status);
    }

    /** Realized value of a completed project: invested grown by the actual return. Null while active. */
    public function realizedValue(): ?int
    {
        if ($this->actual_return === null) {
            return null;
        }

        return (int) round($this->invested * (1 + $this->actual_return / 100));
    }
}
