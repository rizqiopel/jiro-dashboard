<?php

namespace Tests\Feature\Settings;

use App\Models\ActivityLog;
use App\Models\User;
use App\Support\UserAgentParser;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class SecuritySessionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_logout_password_and_two_factor_events_are_audited_without_notifications(): void
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect(route('dashboard', absolute: false));

        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $user->id,
            'subject_type' => 'user',
            'subject_id' => $user->id,
            'event' => 'auth.login',
        ]);

        $this->actingAs($user)
            ->from(route('security.edit'))
            ->put(route('user-password.update'), [
                'current_password' => 'password',
                'password' => 'NewStrongPassword!123',
                'password_confirmation' => 'NewStrongPassword!123',
            ])
            ->assertRedirect(route('security.edit'));

        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $user->id,
            'event' => 'profile.password-updated',
        ]);

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->post(route('two-factor.enable'))
            ->assertRedirect();

        $secret = $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->getJson(route('two-factor.secret-key'))
            ->json('secretKey');

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->post(route('two-factor.confirm'), [
                'code' => (new Google2FA)->getCurrentOtp($secret),
            ])
            ->assertRedirect();

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->delete(route('two-factor.disable'))
            ->assertRedirect();

        $this->actingAs($user)->post(route('logout'))->assertRedirect(route('home'));

        $events = ActivityLog::query()->pluck('event')->all();
        $this->assertContains('auth.login', $events);
        $this->assertContains('auth.two-factor-enabled', $events);
        $this->assertContains('auth.two-factor-confirmed', $events);
        $this->assertContains('auth.two-factor-disabled', $events);
        $this->assertContains('auth.logout', $events);
        $this->assertSame(0, $user->notifications()->count());
    }

    public function test_security_page_lists_database_sessions_with_opaque_ids_and_revokes_other_sessions(): void
    {
        config(['session.driver' => 'database']);

        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $currentSessionId = 'current-session-id-123';
        $otherDeviceSessionId = 'other-device-session-456';
        $thirdPartySessionId = 'third-party-session-789';

        DB::table('sessions')->insert([
            [
                'id' => $currentSessionId,
                'user_id' => $user->id,
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
                'payload' => base64_encode('a:0:{}'),
                'last_activity' => now()->timestamp,
            ],
            [
                'id' => $otherDeviceSessionId,
                'user_id' => $user->id,
                'ip_address' => '10.0.0.2',
                'user_agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1',
                'payload' => base64_encode('a:0:{}'),
                'last_activity' => now()->subMinute()->timestamp,
            ],
            [
                'id' => $thirdPartySessionId,
                'user_id' => $otherUser->id,
                'ip_address' => '10.0.0.3',
                'user_agent' => 'Mozilla/5.0 (X11; Linux x86_64) Firefox/132.0',
                'payload' => base64_encode('a:0:{}'),
                'last_activity' => now()->subMinute()->timestamp,
            ],
        ]);

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('security.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/security')
                ->where('supportsSessionManagement', true)
                ->has('sessions', 2)
                ->where('sessions.0.device', 'Chrome · Windows')
                ->where('sessions.1.device', 'Safari · iOS')
                ->where('sessions.1.is_mobile', true)
                ->where('sessions.0.id', fn (string $id): bool => ! str_contains($id, $currentSessionId)));

        $this->actingAs($user)
            ->from(route('security.edit'))
            ->delete(route('other-sessions.destroy'), ['current_password' => 'wrong-password'])
            ->assertSessionHasErrors('current_password');

        $this->assertDatabaseHas('sessions', ['id' => $otherDeviceSessionId]);

        $this->actingAs($user)
            ->from(route('security.edit'))
            ->delete(route('other-sessions.destroy'), ['current_password' => 'password'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('security.edit'));

        // Current user's other device session is removed; another user's session is untouched.
        $this->assertDatabaseMissing('sessions', ['id' => $otherDeviceSessionId]);
        $this->assertDatabaseHas('sessions', ['id' => $thirdPartySessionId]);
        $this->assertDatabaseHas('activity_logs', [
            'actor_id' => $user->id,
            'event' => 'sessions.other-revoked',
        ]);
    }

    public function test_session_management_is_hidden_when_driver_is_not_database(): void
    {
        config(['session.driver' => 'array']);
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withSession(['auth.password_confirmed_at' => time()])
            ->get(route('security.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/security')
                ->where('supportsSessionManagement', false)
                ->where('sessions', []));
    }

    public function test_user_agent_parser_summarizes_common_devices(): void
    {
        $this->assertSame(['device' => 'Unknown device', 'is_mobile' => false], UserAgentParser::summarize(null));
        $this->assertSame(['device' => 'Edge · Windows', 'is_mobile' => false], UserAgentParser::summarize('Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36 Edg/131.0'));
        $this->assertSame(['device' => 'Firefox · Linux', 'is_mobile' => false], UserAgentParser::summarize('Mozilla/5.0 (X11; Linux x86_64) Firefox/132.0'));
        $this->assertSame(['device' => 'Chrome · Android', 'is_mobile' => true], UserAgentParser::summarize('Mozilla/5.0 (Linux; Android 15) Mobile Chrome/131.0 Safari/537.36'));
    }
}
