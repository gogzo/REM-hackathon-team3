<?php

namespace App\Models;

use App\Enums\PlanStatus;
use App\Enums\ProjectStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InvestmentPlan extends Model
{
    use HasFactory;

    /** user_id, status and review fields are set explicitly by the controllers, never from request input. */
    protected $fillable = ['capital'];

    protected function casts(): array
    {
        return [
            'capital' => 'integer',
            'status' => PlanStatus::class,
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(PlanAllocation::class);
    }

    /** Step two: the amounts the investor put into single projects. */
    public function projects(): HasMany
    {
        return $this->hasMany(PlanProject::class);
    }

    /**
     * Money that can no longer be moved: what this (sent) plan put into active projects where REM has already
     * started using the funds. A draft was never sent, so nothing of it is in use. Projects in a category REM has
     * switched off are left out: the investor can no longer choose that category, so it cannot hold them.
     *
     * @return array<int, int> project id => locked amount
     */
    public function lockedAmounts(): array
    {
        if ($this->status === PlanStatus::Draft) {
            return [];
        }

        return $this->projects()
            ->whereHas('project', fn ($q) => $q
                ->where('status', ProjectStatus::Active)
                ->where('funds_in_use', true)
                ->whereHas('category', fn ($c) => $c->where('is_active', true)))
            ->pluck('amount', 'project_id')
            ->map(fn ($amount) => (int) $amount)
            ->all();
    }
}
