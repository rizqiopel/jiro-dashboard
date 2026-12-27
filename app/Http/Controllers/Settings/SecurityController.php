<?php

namespace App\Http\Controllers\Settings;

use App\Actions\RecordActivity;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use App\Support\UserAgentParser;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;

class SecurityController extends Controller
{
    /**
     * Show the user's security settings page.
     */
    public function edit(TwoFactorAuthenticationRequest $request): Response
    {
        $supportsSessionManagement = config('session.driver') === 'database';

        $props = [
            'canManageTwoFactor' => Features::canManageTwoFactorAuthentication(),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            'supportsSessionManagement' => $supportsSessionManagement,
            'sessions' => $supportsSessionManagement ? $this->activeSessions($request) : [],
        ];

        if (Features::canManageTwoFactorAuthentication()) {
            $request->ensureStateIsValid();

            $props['twoFactorEnabled'] = $request->user()->hasEnabledTwoFactorAuthentication();
            $props['requiresConfirmation'] = Features::optionEnabled(Features::twoFactorAuthentication(), 'confirm');
        }

        return Inertia::render('settings/security', $props);
    }

    /**
     * Update the user's password.
     */
    public function update(PasswordUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->update([
            'password' => $request->password,
        ]);
        app(RecordActivity::class)->record($user, $user, 'profile.password-updated');

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Password updated.')]);

        return back();
    }

    /**
     * Log out all other browser sessions for the authenticated user.
     */
    public function destroyOtherSessions(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string', 'current_password'],
        ]);

        $user = $request->user();
        Auth::guard('web')->logoutOtherDevices($validated['current_password']);

        if (config('session.driver') === 'database') {
            DB::connection(config('session.connection'))
                ->table((string) config('session.table', 'sessions'))
                ->where('user_id', $user->id)
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }

        app(RecordActivity::class)->record($user, $user, 'sessions.other-revoked');

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Other browser sessions signed out.')]);

        return back();
    }

    /** @return list<array{id: string, device: string, is_mobile: bool, ip_address: string|null, is_current: bool, last_active: string}> */
    private function activeSessions(Request $request): array
    {
        $currentSessionId = $request->session()->getId();

        return array_values(DB::connection(config('session.connection'))
            ->table((string) config('session.table', 'sessions'))
            ->where('user_id', $request->user()->id)
            ->orderByDesc('last_activity')
            ->get()
            ->map(function (object $session) use ($currentSessionId): array {
                $sessionId = (string) $session->id;
                $parsed = UserAgentParser::summarize(is_string($session->user_agent) ? $session->user_agent : null);

                return [
                    'id' => hash('sha256', $sessionId),
                    'device' => $parsed['device'],
                    'is_mobile' => $parsed['is_mobile'],
                    'ip_address' => is_string($session->ip_address) ? $session->ip_address : null,
                    'is_current' => hash_equals($currentSessionId, $sessionId),
                    'last_active' => CarbonImmutable::createFromTimestamp((int) $session->last_activity)->toIso8601String(),
                ];
            })
            ->all());
    }
}
