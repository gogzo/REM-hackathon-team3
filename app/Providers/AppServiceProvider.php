<?php

namespace App\Providers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Inertia props are plain objects; the "data" wrapper is only noise for the React side.
        JsonResource::withoutWrapping();

        // Short, stable names in audit_logs.auditable_type instead of PHP class names.
        Relation::enforceMorphMap([
            'user' => \App\Models\User::class,
            'category' => \App\Models\Category::class,
            'project' => \App\Models\Project::class,
            'project_update' => \App\Models\ProjectUpdate::class,
            'investment_plan' => \App\Models\InvestmentPlan::class,
        ]);

        // Outside production, lazy loading throws: an N+1 query fails loudly in dev and in tests.
        Model::preventLazyLoading(! $this->app->isProduction());

        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }
    }
}
