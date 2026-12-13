<?php

namespace App\Http\Middleware;

use App\Enums\PlanStatus;
use App\Http\Resources\SharedUserResource;
use App\Models\InvestmentPlan;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;
use Symfony\Component\HttpFoundation\Response;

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
     * Page data goes out as plain UTF-8. By default JSON writes every Cyrillic letter as a six-byte escape
     * instead of two bytes, which made each response about twice its size. The first page load does the
     * same in resources/views/app.blade.php.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = parent::handle($request, $next);

        if ($response instanceof JsonResponse && $response->headers->has('X-Inertia')) {
            $response->setEncodingOptions($response->getEncodingOptions() | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }

        return $response;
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
            // Sent once per language: the browser keeps them, so later pages and prefetches leave them out (they
            // were two thirds of every response). Keyed by locale, so switching language sends the new set.
            'translations' => Inertia::once(fn () => self::translations($locale))->as("translations.{$locale}"),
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
