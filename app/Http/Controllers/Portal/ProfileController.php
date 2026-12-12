<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Http\Requests\Portal\UpdatePasswordRequest;
use App\Http\Requests\Portal\UpdateProfileRequest;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Portal/Profile', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'locale' => $user->locale,
                'is_public' => $user->is_public,
                'alias_code' => $user->aliasCode(),
            ],
        ]);
    }

    public function update(UpdateProfileRequest $request, Auditor $auditor): RedirectResponse
    {
        $user = $request->user();
        $user->fill($request->validated());

        if ($user->isDirty()) {
            $changes = $auditor->diff($user);
            $user->save();
            $auditor->log('profile.updated', $user, $changes);
        }

        $request->session()->put('locale', $user->locale);

        return back()->with('success', 'profile.saved');
    }

    public function password(UpdatePasswordRequest $request, Auditor $auditor): RedirectResponse
    {
        $user = $request->user();
        $user->forceFill(['password' => $request->validated('password')])->save();
        $auditor->log('profile.password_changed', $user);

        return back()->with('success', 'profile.password_saved');
    }
}
