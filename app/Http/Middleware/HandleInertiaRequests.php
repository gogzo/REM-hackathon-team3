<?php

namespace App\Http\Middleware;

use App\Enums\PlanStatus;
use App\Http\Resources\SharedUserResource;
use App\Models\InvestmentPlan;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    /** @var array<string, array<string, string>> */
    private static array $translations = [];

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Shared props. Only the signed-in user's own safe fields are shared (via a Resource), never
     * passwords, tokens or other investors' data.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $locale = app()->getLocale();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => fn () => $request->user() ? SharedUserResource::make($request->user())->resolve() : null,
            ],
            'locale' => $locale,
            'translations' => fn () => self::translations($locale),
            'demo' => (bool) config('portal.demo'),
            // Admin menu badge: plans that wait for REM's review. Only for admins, never for investors.
            'adminNav' => fn () => $request->user()?->isAdmin()
                ? ['plans_awaiting' => InvestmentPlan::where('status', PlanStatus::Submitted)->count()]
                : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }

    /** @return array<string, string> */
    private static function translations(string $locale): array
    {
        return self::$translations[$locale] ??= json_decode(
            file_get_contents(lang_path("{$locale}.json")) ?: '{}',
            true,
            flags: JSON_THROW_ON_ERROR,
        );
    }
}
