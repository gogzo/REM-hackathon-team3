<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** The plan's second step: how much of the investor's money goes into one project. */
class PlanProject extends Model
{
    public $timestamps = false;

    protected $fillable = ['project_id', 'amount'];

    protected function casts(): array
    {
        return ['amount' => 'integer'];
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(InvestmentPlan::class, 'investment_plan_id');
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
