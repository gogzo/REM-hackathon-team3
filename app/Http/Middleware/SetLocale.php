<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Locale comes from the signed-in user's `locale` column, else the session (guests on the login page), else mk.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = config('portal.locales');
        $locale = $request->user()?->locale ?? $request->session()->get('locale');

        app()->setLocale(in_array($locale, $supported, true) ? $locale : config('portal.default_locale'));

        return $next($request);
    }
}
