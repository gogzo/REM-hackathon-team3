<?php

namespace Tests\Feature;

use App\Enums\PlanStatus;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->admin = User::where('email', 'admin@rem.test')->first();
    }

    /** Lazy loading throws outside production, so rendering every list also proves there is no N+1. */
    public function test_every_admin_page_renders(): void
    {
        $project = Project::first();
        $pages = [
            '/admin' => 'Admin/Overview',
            '/admin/plans' => 'Admin/Plans/Index',
            '/admin/plans?status=submitted' => 'Admin/Plans/Index',
            '/admin/plans/'.InvestmentPlan::first()->id => 'Admin/Plans/Show',
            '/admin/investors' => 'Admin/Investors/Index',
            '/admin/investors/create' => 'Admin/Investors/Form',
            '/admin/categories' => 'Admin/Categories/Index',
            '/admin/categories/'.Category::first()->id.'/edit' => 'Admin/Categories/Form',
            '/admin/projects' => 'Admin/Projects/Index',
            "/admin/projects/{$project->id}/edit" => 'Admin/Projects/Form',
            "/admin/projects/{$project->id}/updates/create" => 'Admin/ProjectUpdates/Form',
            '/admin/audit-log' => 'Admin/AuditLog/Index',
        ];

        foreach ($pages as $url => $component) {
            $this->actingAs($this->admin)->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_overview_counts(): void
    {
        $this->actingAs($this->admin)->get('/admin')->assertInertia(fn (Assert $page) => $page
            ->where('counts.investors', 4)->where('counts.active_projects', 6)
            ->where('counts.completed_projects', 7)->where('counts.plans_awaiting_review', 2));
    }

    public function test_admin_edit_to_a_project_writes_an_audit_log_row(): void
    {
        $project = Project::where('name', 'Sky City Suites')->first();
        $payload = [
            'category_id' => $project->category_id, 'name' => $project->name, 'location_mk' => $project->location_mk, 'location_en' => $project->location_en,
            'status' => 'active', 'invested' => $project->invested, 'target_value' => $project->target_value,
            'target_return' => $project->target_return, 'progress' => 61, 'image_url' => $project->image_url,
            'image_credit' => $project->image_credit, 'description_mk' => $project->description_mk, 'description_en' => $project->description_en,
        ];

        $this->actingAs($this->admin)->put("/admin/projects/{$project->id}", $payload)->assertSessionHasNoErrors()->assertRedirect();

        $log = AuditLog::where('action', 'project.updated')->latest('id')->first();
        $this->assertNotNull($log);
        $this->assertSame($this->admin->id, $log->user_id);
        $this->assertSame('project', $log->auditable_type);
        $this->assertSame($project->id, $log->auditable_id);
        $this->assertSame(['old' => 58, 'new' => 61], $log->changes['progress']);
    }

    public function test_project_needs_a_location_in_both_languages(): void
    {
        $project = Project::first();

        $this->actingAs($this->admin)->put("/admin/projects/{$project->id}", ['location_mk' => 'Центар, Скопје', 'location_en' => ''])
            ->assertSessionHasErrors('location_en');
    }

    public function test_active_project_cannot_have_an_actual_return(): void
    {
        $project = Project::where('status', 'active')->first();

        $this->actingAs($this->admin)->put("/admin/projects/{$project->id}", ['status' => 'active', 'actual_return' => 10])
            ->assertSessionHasErrors('actual_return');
    }

    public function test_mark_plan_as_reviewed_is_audited(): void
    {
        $plan = User::where('email', 'investor@rem.test')->first()->investmentPlan;

        $this->actingAs($this->admin)->put("/admin/plans/{$plan->id}/review", ['admin_note' => 'OK'])->assertRedirect();

        $plan->refresh();
        $this->assertSame(PlanStatus::Reviewed, $plan->status);
        $this->assertSame($this->admin->id, $plan->reviewed_by);
        $this->assertSame('OK', $plan->admin_note);
        $this->assertDatabaseHas('audit_logs', ['action' => 'plan.reviewed', 'auditable_id' => $plan->id]);

        $this->actingAs($this->admin)->get('/admin/audit-log?action=plan.reviewed')->assertInertia(fn (Assert $page) => $page->has('logs.data', 1));
    }

    public function test_investor_cannot_review_or_open_admin_plan_pages(): void
    {
        $investor = User::where('email', 'investor@rem.test')->first();
        $otherPlan = User::where('email', 'ana@rem.test')->first()->investmentPlan;

        $this->actingAs($investor)->get("/admin/plans/{$otherPlan->id}")->assertForbidden();
        $this->actingAs($investor)->put("/admin/plans/{$otherPlan->id}/review", [])->assertForbidden();
    }

    public function test_create_and_disable_an_investor(): void
    {
        $this->actingAs($this->admin)->post('/admin/investors', [
            'name' => 'Нов Инвеститор', 'email' => 'new@rem.test', 'locale' => 'en', 'password' => 'temporary-123', 'capital' => 75000,
        ])->assertRedirect('/admin/investors');

        $investor = User::where('email', 'new@rem.test')->first();
        $this->assertTrue($investor->isInvestor());
        $this->assertSame(75000, $investor->capital);
        $this->assertSame('en', $investor->locale);
        $this->assertNotNull($investor->public_alias);

        $log = AuditLog::where('action', 'investor.created')->first();
        $this->assertStringNotContainsString('temporary-123', json_encode($log->changes));

        $this->actingAs($this->admin)->patch("/admin/investors/{$investor->id}/toggle")->assertRedirect();
        $this->assertFalse($investor->fresh()->is_active);
        $this->assertDatabaseHas('audit_logs', ['action' => 'investor.disabled', 'auditable_id' => $investor->id]);
    }

    public function test_audit_log_shows_readable_subjects(): void
    {
        $this->actingAs($this->admin)->post('/admin/investors', [
            'name' => 'Нов Инвеститор', 'email' => 'new@rem.test', 'locale' => 'mk', 'password' => 'temporary-123', 'capital' => 75000,
        ]);
        $investor = User::where('email', 'new@rem.test')->first();

        $this->actingAs($this->admin)->get('/admin/audit-log')->assertOk()->assertInertia(fn ($page) => $page
            ->component('Admin/AuditLog/Index')
            ->where('logs.data.0.action', 'investor.created')
            ->where('logs.data.0.subject.label', 'Нов Инвеститор')
            ->where('logs.data.0.subject.url', "/admin/investors/{$investor->id}/edit")
            ->where('logs.data.0.changes.capital', 75000)
            ->has('names.categories')
            ->has('names.projects'));
    }

    public function test_admin_menu_badge_is_shared_with_admins_only(): void
    {
        $this->actingAs($this->admin)->get('/admin')->assertInertia(fn ($page) => $page->where('adminNav.plans_awaiting', 2));

        $investor = User::where('email', 'investor@rem.test')->first();
        $this->actingAs($investor)->get('/portal')->assertInertia(fn ($page) => $page->where('adminNav', null));
    }

    public function test_admin_accounts_cannot_be_edited_as_investors(): void
    {
        $this->actingAs($this->admin)->patch("/admin/investors/{$this->admin->id}/toggle")->assertNotFound();
    }

    public function test_category_in_use_cannot_be_deleted(): void
    {
        $category = Category::where('slug', 'renovation')->first();

        $this->actingAs($this->admin)->delete("/admin/categories/{$category->id}")->assertSessionHasErrors('delete');
        $this->assertModelExists($category);

        $unused = Category::factory()->create();
        $this->actingAs($this->admin)->delete("/admin/categories/{$unused->id}")->assertRedirect('/admin/categories');
        $this->assertModelMissing($unused);
        $this->assertDatabaseHas('audit_logs', ['action' => 'category.deleted']);
    }

    public function test_project_updates_are_scoped_to_their_project(): void
    {
        [$a, $b] = Project::take(2)->get();
        $updateOfB = $b->updates()->first();

        $this->actingAs($this->admin)->delete("/admin/projects/{$a->id}/updates/{$updateOfB->id}")->assertNotFound();
        $this->assertModelExists($updateOfB);

        $this->actingAs($this->admin)->post("/admin/projects/{$a->id}/updates", [
            'title_mk' => 'Тест', 'title_en' => 'Test', 'published_at' => '2026-12-10',
        ])->assertRedirect("/admin/projects/{$a->id}/edit");
        $this->assertDatabaseHas('audit_logs', ['action' => 'project_update.created']);
    }
}
