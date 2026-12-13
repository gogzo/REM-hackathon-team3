<?php

namespace App\Providers;

use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use App\Services\Assistant\ChatModel;
use App\Services\Assistant\GeminiChatModel;
use App\Services\Assistant\GroqChatModel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The assistant's language model, chosen by ASSISTANT_PROVIDER. Tests swap in a fake.
        $this->app->singleton(ChatModel::class, fn () => match (config('services.assistant.provider')) {
            'gemini' => new GeminiChatModel,
            default => new GroqChatModel,
        });
    }

    public function boot(): void
    {
        // Inertia props are plain objects; the "data" wrapper is only noise for the React side.
        JsonResource::withoutWrapping();

        // Short, stable names in audit_logs.auditable_type instead of PHP class names.
        Relation::enforceMorphMap([
            'user' => User::class,
            'category' => Category::class,
            'project' => Project::class,
            'project_update' => ProjectUpdate::class,
            'investment_plan' => InvestmentPlan::class,
        ]);

        // Outside production, lazy loading throws: an N+1 query fails loudly in dev and in tests.
        Model::preventLazyLoading(! $this->app->isProduction());

        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }
    }
}
