<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\PlanResource;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $plan = $request->user()->investmentPlan()->with('allocations.category')->first();

        return Inertia::render('Portal/Analytics', [
            'plan' => $plan ? PlanResource::make($plan) : null,
            'categories' => CategoryResource::collection(Category::active()->ordered()->get()),
        ]);
    }
}
