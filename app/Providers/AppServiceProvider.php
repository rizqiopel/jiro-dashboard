<?php

namespace App\Providers;

use App\Actions\RecordActivity;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Fortify\Events\TwoFactorAuthenticationConfirmed;
use Laravel\Fortify\Events\TwoFactorAuthenticationDisabled;
use Laravel\Fortify\Events\TwoFactorAuthenticationEnabled;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureSecurityAudit();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Record authentication and two-factor lifecycle events in the activity log.
     */
    protected function configureSecurityAudit(): void
    {
        Event::listen(Login::class, function (Login $event): void {
            if ($event->guard === 'web' && $event->user instanceof User) {
                app(RecordActivity::class)->record($event->user, $event->user, 'auth.login');
            }
        });

        Event::listen(Logout::class, function (Logout $event): void {
            if ($event->guard === 'web'
                && $event->user instanceof User
                && User::query()->whereKey($event->user->id)->exists()) {
                app(RecordActivity::class)->record($event->user, $event->user, 'auth.logout');
            }
        });

        Event::listen(TwoFactorAuthenticationEnabled::class, function (TwoFactorAuthenticationEnabled $event): void {
            app(RecordActivity::class)->record($event->user, $event->user, 'auth.two-factor-enabled');
        });

        Event::listen(TwoFactorAuthenticationConfirmed::class, function (TwoFactorAuthenticationConfirmed $event): void {
            app(RecordActivity::class)->record($event->user, $event->user, 'auth.two-factor-confirmed');
        });

        Event::listen(TwoFactorAuthenticationDisabled::class, function (TwoFactorAuthenticationDisabled $event): void {
            app(RecordActivity::class)->record($event->user, $event->user, 'auth.two-factor-disabled');
        });
    }
}
