<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortalPagesTest extends TestCase
{
    use RefreshDatabase;

    private User $investor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->investor = User::where('email', 'investor@rem.test')->first();
    }

    public function test_dashboard(): void
    {
        $this->actingAs($this->investor)->get('/portal')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Portal/Dashboard')
            ->where('plan.capital', 200000)
            ->where('capital', 200000)
            ->where('plan.weighted_return', 27.2)
            ->where('stats.active', 6)
            ->where('stats.completed', 7)
            ->where('stats.demo_profit', 276400)
            ->has('updates', 5));
    }

    public function test_investments(): void
    {
        $this->actingAs($this->investor)->get('/portal/plan')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Portal/Investments')
            ->where('capital', 200000)
            ->has('categories', 6)
            ->has('projects', 6)
            ->has('plan.allocations', 4)
            ->has('plan.projects', 4)
            // Diamond Residence 18 and Grand River Apartments already use their funds.
            ->where('plan.locked', fn ($locked) => collect($locked)->sort()->values()->all() === [30000, 40000]));
    }

    public function test_projects_tabs_search_and_category_filter(): void
    {
        $this->actingAs($this->investor)->get('/portal/projects')->assertInertia(fn (Assert $page) => $page
            ->component('Portal/Projects')->has('projects.data', 6)->where('counts.active', 6)->where('counts.completed', 7));

        $this->actingAs($this->investor)->get('/portal/projects?status=completed')->assertInertia(fn (Assert $page) => $page
            ->has('projects.data', 7)->where('filters.status', 'completed'));

        $this->actingAs($this->investor)->get('/portal/projects?q=Карпош')->assertInertia(fn (Assert $page) => $page
            ->has('projects.data', 1)->where('projects.data.0.name', 'Grand River Apartments'));

        $this->actingAs($this->investor)->get('/portal/projects?status=completed&category=renovation')->assertInertia(fn (Assert $page) => $page
            ->has('projects.data', 2));
    }

    public function test_project_detail(): void
    {
        $project = Project::where('name', 'Central Flip 01')->first();

        $this->actingAs($this->investor)->get("/portal/projects/{$project->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Portal/ProjectShow')
            ->where('project.actual_return', 29.4)
            ->has('project.description_mk')
            ->has('project.updates', 2)
            ->where('mine', null));
    }

    public function test_project_detail_shows_the_investors_own_amount(): void
    {
        $project = Project::where('name', 'Diamond Residence 18')->first();

        $this->actingAs($this->investor)->get("/portal/projects/{$project->id}")->assertInertia(fn (Assert $page) => $page
            ->where('mine.amount', 40000)
            ->where('mine.locked', true));
    }

    public function test_analytics(): void
    {
        $this->actingAs($this->investor)->get('/portal/analytics')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Portal/Analytics')->has('categories', 6)->where('plan.weighted_return', 27.2));
    }

    public function test_profile_page_and_update_is_audited(): void
    {
        $this->actingAs($this->investor)->get('/portal/profile')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Portal/Profile')->where('profile.alias_code', '1042')->where('profile.is_public', false));

        $this->actingAs($this->investor)->put('/portal/profile', ['name' => 'Филип Ф.', 'locale' => 'en', 'is_public' => true])->assertRedirect();

        $this->investor->refresh();
        $this->assertSame('en', $this->investor->locale);
        $this->assertTrue($this->investor->is_public);
        $this->assertDatabaseHas('audit_logs', ['action' => 'profile.updated', 'auditable_id' => $this->investor->id]);
    }

    public function test_password_change_requires_current_password(): void
    {
        $this->actingAs($this->investor)->put('/portal/profile/password', [
            'current_password' => 'wrong', 'password' => 'n3w-Password!', 'password_confirmation' => 'n3w-Password!',
        ])->assertSessionHasErrors('current_password');
    }

    public function test_shared_props_never_leak_secrets_or_other_investors(): void
    {
        $html = $this->actingAs($this->investor)->get('/portal')->getContent();

        $this->assertStringNotContainsString('remember_token', $html);
        $this->assertStringNotContainsString('$2y$', $html); // no bcrypt hashes
        $this->assertStringNotContainsString('ana@rem.test', $html);
        $this->assertStringNotContainsString('150000', $html); // Ana's capital
    }

    public function test_page_data_is_plain_utf8_and_translations_go_once_per_language(): void
    {
        $version = $this->get('/login')->viewData('page')['version'] ?? '';
        $inertia = ['X-Inertia' => 'true', 'X-Requested-With' => 'XMLHttpRequest', 'X-Inertia-Version' => $version];

        // First visit: Cyrillic as plain UTF-8 (not \u escapes), translations included and marked as once-props.
        $first = $this->actingAs($this->investor)->get('/portal', $inertia)->assertOk();
        $this->assertStringContainsString('Почетна', $first->getContent());
        $this->assertStringNotContainsString('\u04', $first->getContent());
        $this->assertSame('Почетна', $first->json('props.translations')['nav.home']);
        $this->assertArrayHasKey('translations.mk', $first->json('onceProps'));

        // The browser already has them: later visits leave them out.
        $next = $this->actingAs($this->investor)->get('/portal/projects', $inertia + ['X-Inertia-Except-Once-Props' => 'translations.mk'])->assertOk();
        $this->assertNull($next->json('props.translations'));

        // After a switch to English the browser does not have "translations.en" yet, so they are sent.
        $this->investor->forceFill(['locale' => 'en'])->save();
        $english = $this->actingAs($this->investor)->get('/portal/projects', $inertia + ['X-Inertia-Except-Once-Props' => 'translations.mk'])->assertOk();
        $this->assertSame('Home', $english->json('props.translations')['nav.home']);
    }

    public function test_page_is_rendered_in_the_users_locale(): void
    {
        $this->investor->forceFill(['locale' => 'en'])->save();

        $this->actingAs($this->investor)->get('/portal')->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')->where('translations', fn ($t) => $t['nav.home'] === 'Home'));
    }

    public function test_project_location_is_bilingual_and_searchable_in_both_languages(): void
    {
        $project = Project::where('name', 'Diamond Residence 18')->first();

        $this->actingAs($this->investor)->get("/portal/projects/{$project->id}")
            ->assertInertia(fn (Assert $page) => $page
                ->where('project.location_mk', 'Центар, Скопје')
                ->where('project.location_en', 'Centar, Skopje'));

        foreach (['Центар', 'Centar'] as $term) {
            $this->actingAs($this->investor)->get('/portal/projects?q='.urlencode($term))
                ->assertInertia(fn (Assert $page) => $page->where('projects.data.0.name', 'Diamond Residence 18'));
        }
    }
}
