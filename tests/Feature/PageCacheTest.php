<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Pages carry an ETag, so a returning browser gets "304 Not Modified" (no body) when the page did not change
 * (app/Http/Middleware/RevalidatePages.php). They stay private and are re-checked on every visit.
 */
class PageCacheTest extends TestCase
{
    use RefreshDatabase;

    private User $investor;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->investor = User::where('email', 'investor@rem.test')->first();
        $this->admin = User::where('role', 'admin')->first();
    }

    public function test_a_page_has_an_etag_and_is_private_and_revalidated(): void
    {
        $response = $this->actingAs($this->investor)->get('/portal');

        $response->assertOk();
        $this->assertNotEmpty($response->headers->get('ETag'));
        $cache = $response->headers->get('Cache-Control');
        $this->assertStringContainsString('no-cache', $cache);
        $this->assertStringContainsString('private', $cache);
        $this->assertStringNotContainsString('public', $cache);
        $this->assertStringNotContainsString('max-age', $cache);
    }

    public function test_unchanged_pages_get_an_empty_304(): void
    {
        foreach (['/portal', '/portal/plan', '/portal/projects', '/portal/analytics'] as $url) {
            $etag = $this->actingAs($this->investor)->get($url)->headers->get('ETag');
            $response = $this->actingAs($this->investor)->get($url, ['If-None-Match' => $etag]);
            $response->assertStatus(304);
            $this->assertSame('', $response->getContent(), $url);
        }

        $etag = $this->actingAs($this->admin)->get('/admin/plans')->headers->get('ETag');
        $this->actingAs($this->admin)->get('/admin/plans', ['If-None-Match' => $etag])->assertStatus(304);
    }

    public function test_the_etag_apache_marks_as_compressed_still_matches(): void
    {
        $etag = $this->get('/login')->headers->get('ETag');

        // mod_deflate sends W/"hash" out as W/"hash-gzip" and the browser sends that back.
        $this->get('/login', ['If-None-Match' => substr($etag, 0, -1).'-gzip"'])->assertStatus(304);
    }

    public function test_another_person_or_a_change_gets_the_full_page(): void
    {
        $investorTag = $this->actingAs($this->investor)->get('/portal/profile')->headers->get('ETag');

        // Another account's page at the same URL differs, so the saved copy is never reused for it.
        $other = User::factory()->create(['role' => 'investor']);
        $this->actingAs($other)->get('/portal/profile', ['If-None-Match' => $investorTag])->assertOk();

        // A changed profile is a different page.
        $this->investor->update(['name' => 'Changed Name']);
        $this->actingAs($this->investor->fresh())->get('/portal/profile', ['If-None-Match' => $investorTag])->assertOk();
    }

    public function test_signed_out_visitors_are_redirected_not_served_a_copy(): void
    {
        $etag = $this->actingAs($this->investor)->get('/portal')->headers->get('ETag');
        $this->post('/logout');

        $this->get('/portal', ['If-None-Match' => $etag])->assertRedirect('/login');
    }

    public function test_logout_clears_the_tabs_history_and_prefetched_pages(): void
    {
        $this->actingAs($this->investor)->post('/logout')->assertRedirect('/login');

        $page = $this->get('/login', ['X-Inertia' => 'true', 'X-Inertia-Version' => $this->inertiaVersion()])->json();
        $this->assertTrue($page['clearHistory'] ?? false);
    }

    public function test_redirects_errors_and_writes_are_not_cached(): void
    {
        $this->get('/')->assertRedirect()->assertHeaderMissing('ETag');
        $this->actingAs($this->investor)->get('/admin')->assertForbidden()->assertHeaderMissing('ETag');
        $this->actingAs($this->investor)->put('/portal/profile', [])->assertHeaderMissing('ETag');
    }

    private function inertiaVersion(): string
    {
        return (string) app(\App\Http\Middleware\HandleInertiaRequests::class)->version(request());
    }
}
