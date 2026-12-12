<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AccessControlTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login_from_portal_and_admin(): void
    {
        $this->get('/portal')->assertRedirect('/login');
        $this->get('/admin')->assertRedirect('/login');
    }

    public function test_investor_gets_403_on_admin(): void
    {
        $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
    }

    public function test_admin_gets_403_on_portal(): void
    {
        $this->actingAs(User::factory()->admin()->create())->get('/portal')->assertForbidden();
    }

    public function test_disabled_user_is_signed_out(): void
    {
        $this->actingAs(User::factory()->disabled()->create())->get('/portal')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_security_headers_are_sent(): void
    {
        $this->get('/login')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_forbidden_and_missing_pages_use_the_branded_error_page(): void
    {
        $investor = User::factory()->create();

        $this->actingAs($investor)->get('/admin')->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page->component('Error')->where('status', 403)->where('homeUrl', '/portal')
                ->where('title', 'Немате пристап'));

        $this->get('/no-such-page')->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('Error')->where('status', 404));
    }
}
