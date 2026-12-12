<?php

namespace App\Policies;

use App\Models\InvestmentPlan;
use App\Models\User;

/** An investor may only see and change their own plan. Admins can see and review every plan, but never edit one. */
class InvestmentPlanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, InvestmentPlan $plan): bool
    {
        return $user->isAdmin() || $plan->user_id === $user->id;
    }

    public function update(User $user, InvestmentPlan $plan): bool
    {
        return $user->isInvestor() && $plan->user_id === $user->id;
    }

    public function review(User $user, InvestmentPlan $plan): bool
    {
        return $user->isAdmin();
    }
}
