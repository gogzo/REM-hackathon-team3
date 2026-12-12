<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\InvestorRequest;
use App\Http\Resources\Admin\InvestorResource;
use App\Models\User;
use App\Services\Auditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InvestorController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->validate(['q' => ['nullable', 'string', 'max:100']])['q'] ?? null;

        $investors = User::investors()
            ->with('investmentPlan:id,user_id,status')
            ->when($search, fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', '%'.addcslashes($search, '%_\\').'%')
                ->orWhere('email', 'like', '%'.addcslashes($search, '%_\\').'%')))
            ->orderBy('name')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Admin/Investors/Index', [
            'investors' => InvestorResource::collection($investors),
            'filters' => ['q' => $search ?? ''],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Investors/Form', ['investor' => null]);
    }

    public function store(InvestorRequest $request, Auditor $auditor): RedirectResponse
    {
        $data = $request->validated();
        $investor = new User(['name' => $data['name'], 'email' => $data['email'], 'locale' => $data['locale'], 'password' => $data['password']]);
        $investor->forceFill(['role' => Role::Investor, 'is_active' => true, 'capital' => $data['capital']])->save();

        $auditor->log('investor.created', $investor, [
            'name' => $investor->name, 'email' => $investor->email, 'locale' => $investor->locale,
            'capital' => $investor->capital, 'password' => 'set',
        ]);

        return to_route('admin.investors.index')->with('success', 'admin.saved');
    }

    public function edit(User $investor): Response
    {
        $this->ensureInvestor($investor);

        return Inertia::render('Admin/Investors/Form', ['investor' => InvestorResource::make($investor)]);
    }

    public function update(InvestorRequest $request, User $investor, Auditor $auditor): RedirectResponse
    {
        $this->ensureInvestor($investor);
        $data = $request->validated();

        $investor->fill(['name' => $data['name'], 'email' => $data['email'], 'locale' => $data['locale']]);
        $investor->forceFill(['capital' => $data['capital']]);
        if (! empty($data['password'])) {
            $investor->password = $data['password'];
        }
        $changes = $auditor->diff($investor);
        $investor->save();
        $auditor->log('investor.updated', $investor, $changes);

        return to_route('admin.investors.index')->with('success', 'admin.saved');
    }

    /** Enable or disable sign-in. A disabled investor is signed out on their next request. */
    public function toggle(User $investor, Auditor $auditor): RedirectResponse
    {
        $this->ensureInvestor($investor);

        $investor->forceFill(['is_active' => ! $investor->is_active]);
        $changes = $auditor->diff($investor);
        $investor->save();
        $auditor->log($investor->is_active ? 'investor.enabled' : 'investor.disabled', $investor, $changes);

        return back()->with('success', 'admin.saved');
    }

    private function ensureInvestor(User $user): void
    {
        abort_unless($user->isInvestor(), 404);
    }
}
