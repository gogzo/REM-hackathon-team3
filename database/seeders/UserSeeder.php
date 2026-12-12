<?php

namespace Database\Seeders;

use App\Enums\PlanStatus;
use App\Enums\Role;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class UserSeeder extends Seeder
{
    /**
     * The demo investor's plan. The video's split (renovation 35, construction 50, rental 10, furnishing 5)
     * gives a weighted return of 28.8%; this split gives 27.195% → "+27.2%", as the spec requires.
     */
    public const DEMO_SPLIT = ['renovation' => 35, 'construction' => 35, 'rental' => 20, 'furnishing' => 10];

    public function run(): void
    {
        $admin = $this->user('admin@rem.test', 'REM Администратор', Role::Admin);

        // REM sets every investor's capital; investors cannot change it.
        $filip = $this->user('investor@rem.test', 'Филип Филиповски', Role::Investor, alias: 'Анонимен инвеститор #1042', capital: 200_000);
        // Diamond Residence 18 and Grand River Apartments already use their funds, so those amounts are locked.
        $this->plan($filip, self::DEMO_SPLIT, PlanStatus::Submitted, '2026-12-01 10:15', projects: [
            'Diamond Residence 18' => 40_000, 'Grand River Apartments' => 30_000,
            'Urban Living Development' => 25_000, 'Sky City Suites' => 20_000,
        ]);

        $ana = $this->user('ana@rem.test', 'Ана Стојанова', Role::Investor, public: true, capital: 150_000);
        $this->plan($ana, ['rental' => 40, 'business' => 30, 'stocks' => 30], PlanStatus::Reviewed, '2026-11-12 09:30', $admin, [
            'Hospitality Growth' => 30_000, 'Balkan Growth Portfolio' => 45_000,
        ]);

        $marko = $this->user('marko@rem.test', 'Марко Николов', Role::Investor, capital: 80_000);
        $this->plan($marko, ['construction' => 60, 'renovation' => 40], PlanStatus::Submitted, '2026-12-08 16:45', projects: [
            'Grand River Apartments' => 20_000, 'Diamond Residence 18' => 10_000,
        ]);

        $this->user('elena@rem.test', 'Елена Петрова', Role::Investor, locale: 'en', capital: 50_000);
    }

    private function user(string $email, string $name, Role $role, bool $public = false, ?string $alias = null, string $locale = 'mk', ?int $capital = null): User
    {
        $user = User::firstOrNew(['email' => $email]);
        $user->forceFill([
            'name' => $name,
            'password' => 'password',
            'role' => $role,
            'locale' => $locale,
            'is_public' => $public,
            'is_active' => true,
            'capital' => $capital,
            'email_verified_at' => now(),
        ]);
        if ($alias) {
            $user->public_alias = $alias;
        }
        $user->save();

        return $user;
    }

    /**
     * @param  array<string, int>  $split  category slug => percent
     * @param  array<string, int>  $projects  project name => amount (step two)
     */
    private function plan(User $user, array $split, PlanStatus $status, string $submittedAt, ?User $reviewer = null, array $projects = []): void
    {
        $plan = InvestmentPlan::firstOrNew(['user_id' => $user->id]);
        $plan->forceFill([
            'capital' => $user->capital,
            'status' => $status,
            'submitted_at' => Carbon::parse($submittedAt),
            'reviewed_at' => $reviewer ? Carbon::parse($submittedAt)->addDays(2) : null,
            'reviewed_by' => $reviewer?->id,
            'admin_note' => $reviewer ? 'Планот е прегледан и усогласен со профилот на ризик.' : null,
        ])->save();

        $categories = Category::whereIn('slug', array_keys($split))->pluck('id', 'slug');
        $plan->allocations()->delete();
        foreach ($split as $slug => $percent) {
            $plan->allocations()->create(['category_id' => $categories[$slug], 'percent' => $percent]);
        }

        $projectIds = Project::whereIn('name', array_keys($projects))->pluck('id', 'name');
        $plan->projects()->delete();
        foreach ($projects as $name => $amount) {
            $plan->projects()->create(['project_id' => $projectIds[$name], 'amount' => $amount]);
        }
    }
}
