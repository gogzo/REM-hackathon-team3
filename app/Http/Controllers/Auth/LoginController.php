<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class LoginController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();
        $request->session()->regenerate();

        $user = $request->user();
        $request->session()->put('locale', $user->locale);

        return redirect()->intended($user->isAdmin() ? '/admin' : '/portal');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // The tab keeps the pages visited (Inertia history) and prefetched. This deletes the history's key
        // (history encryption, config/inertia.php, on in production) and the prefetched pages, so the Back
        // button after logout goes to the login page instead of showing this investor's pages.
        // After invalidate(): it is a session flag that the login page's response carries to the browser.
        Inertia::clearHistory();

        return redirect('/login');
    }
}
