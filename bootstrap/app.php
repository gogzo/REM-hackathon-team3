<?php

use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RevalidatePages;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(SecurityHeaders::class);

        $middleware->web(append: [
            SetLocale::class,
            HandleInertiaRequests::class,
            // Last, so it hashes the finished page: ETag + 304 when it did not change (see the class).
            RevalidatePages::class,
        ]);

        $middleware->alias(['role' => EnsureRole::class]);

        $middleware->redirectGuestsTo('/login');
        $middleware->redirectUsersTo(fn (Request $request) => $request->user()?->isAdmin() ? '/admin' : '/portal');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Branded error pages. 403/404 always; 500/503 only when the debug page is off.
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            if ($status === 419) {
                return back()->with('status', __('errors.419'));
            }

            $branded = in_array($status, [403, 404], true)
                || (in_array($status, [500, 503], true) && ! config('app.debug'));

            if (! $branded || $request->expectsJson()) {
                return $response;
            }

            return Inertia::render('Error', [
                'status' => $status,
                'title' => __("errors.{$status}.title"),
                'text' => __("errors.{$status}.text"),
                'home' => __('errors.home'),
                'homeUrl' => $request->user() ? ($request->user()->isAdmin() ? '/admin' : '/portal') : '/login',
            ])->toResponse($request)->setStatusCode($status);
        });
    })->create();
