<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use App\Notifications\QueuedResetPassword;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_investor_signs_in_and_lands_on_portal(): void
    {
        $user = User::factory()->create(['email' => 'i@rem.test']);

        $this->post('/login', ['email' => 'i@rem.test', 'password' => 'password'])->assertRedirect('/portal');
        $this->assertAuthenticatedAs($user);
    }

    public function test_admin_lands_on_admin(): void
    {
        User::factory()->admin()->create(['email' => 'a@rem.test']);

        $this->post('/login', ['email' => 'a@rem.test', 'password' => 'password'])->assertRedirect('/admin');
    }

    public function test_login_is_rate_limited_after_five_failures(): void
    {
        User::factory()->create(['email' => 'i@rem.test']);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'i@rem.test', 'password' => 'wrong'])->assertSessionHasErrors('email');
        }

        // Even the right password is refused once the limit is reached.
        $response = $this->post('/login', ['email' => 'i@rem.test', 'password' => 'password'])->assertSessionHasErrors('email');
        $throttlePrefix = strtok(__('auth.throttle'), ':');
        $this->assertStringStartsWith($throttlePrefix, $response->getSession()->get('errors')->first('email'));
        $this->assertGuest();
    }

    public function test_disabled_user_cannot_sign_in(): void
    {
        User::factory()->disabled()->create(['email' => 'd@rem.test']);

        $this->post('/login', ['email' => 'd@rem.test', 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_reset_link_answer_does_not_reveal_unknown_emails(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'i@rem.test']);

        $known = $this->post('/forgot-password', ['email' => 'i@rem.test'])->assertSessionHas('status');
        $unknown = $this->post('/forgot-password', ['email' => 'nobody@rem.test'])->assertSessionHas('status');

        $this->assertSame($known->getSession()->get('status'), $unknown->getSession()->get('status'));
        Notification::assertSentTo($user, QueuedResetPassword::class);
    }

    public function test_logout(): void
    {
        $this->actingAs(User::factory()->create())->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
    }
}
