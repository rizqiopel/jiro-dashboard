<?php

namespace App\Actions;

use App\Models\ActivityLog;
use App\Models\Project;
use App\Models\User;
use App\Models\WorkspaceSetting;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

class RecordActivity
{
    public const EVENTS = [
        'auth.login',
        'auth.logout',
        'auth.two-factor-enabled',
        'auth.two-factor-confirmed',
        'auth.two-factor-disabled',
        'project.created',
        'project.updated',
        'project.deleted',
        'user.created',
        'user.updated',
        'user.password-link-sent',
        'profile.updated',
        'profile.password-updated',
        'profile.deleted',
        'sessions.other-revoked',
        'role.created',
        'role.updated',
        'role.deleted',
        'settings.updated',
    ];

    /** @param list<string> $fields */
    public function record(?User $actor, Project|User|Role|WorkspaceSetting $subject, string $event, array $fields = []): void
    {
        if (! in_array($event, self::EVENTS, true)) {
            throw new \InvalidArgumentException('Unsupported activity event.');
        }
        $allowed = match (true) {
            $subject instanceof WorkspaceSetting => array_keys(app(ResolveWorkspaceSettings::class)->defaults()),
            $subject instanceof Project => ['name', 'description', 'status'],
            $subject instanceof Role => ['name', 'permissions'],
            default => ['name', 'email', 'role', 'is_active'],
        };
        $safeFields = array_values(array_intersect($allowed, $fields));
        $subjectType = match (true) {
            $subject instanceof WorkspaceSetting => 'settings',
            $subject instanceof Project => 'project',
            $subject instanceof Role => 'role',
            default => 'user',
        };
        DB::transaction(function () use ($actor, $subject, $subjectType, $event, $safeFields): void {
            ActivityLog::create([
                'actor_id' => $actor?->id,
                'event' => $event,
                'subject_type' => $subjectType,
                'subject_id' => $subject->id,
                'changed_fields' => $safeFields,
            ]);
            if ($subject instanceof Project || $subject instanceof User) {
                app(NotifyWorkspaceActivity::class)->send($actor, $subject, $event, $safeFields);
            }
        });
    }
}
