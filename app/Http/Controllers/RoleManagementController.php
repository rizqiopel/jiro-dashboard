<?php

namespace App\Http\Controllers;

use App\Actions\RecordActivity;
use App\Http\Requests\StoreRoleRequest;
use App\Http\Requests\UpdateRoleRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleManagementController extends Controller
{
    /** @var list<string> */
    public const ADMIN_REQUIRED_PERMISSIONS = [
        'dashboard.view',
        'users.view',
        'users.update',
        'roles.view',
        'roles.update',
    ];

    public function index(): Response
    {
        Gate::authorize('roles.view');

        /** @var list<string> $baselineNames */
        $baselineNames = array_keys(config('jiro.roles'));

        $countsTable = (string) config('permission.table_names.model_has_roles', 'model_has_roles');
        /** @var array<int|string, int|string> $userCounts */
        $userCounts = DB::table($countsTable)
            ->selectRaw('role_id, COUNT(*) as aggregate')
            ->where('model_type', (new User)->getMorphClass())
            ->groupBy('role_id')
            ->pluck('aggregate', 'role_id')
            ->all();

        $roles = Role::query()
            ->where('guard_name', 'web')
            ->with('permissions:id,name')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'is_baseline' => in_array($role->name, $baselineNames, true),
                'users_count' => (int) ($userCounts[$role->id] ?? 0),
                'permissions' => $role->permissions->pluck('name')->sort()->values()->all(),
            ])
            ->all();

        return Inertia::render('roles/index', [
            'roles' => $roles,
            'can' => [
                'update' => Gate::allows('roles.update'),
            ],
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('roles.view');
        Gate::authorize('roles.update');

        return Inertia::render('roles/create', [
            'permissions' => $this->allPermissionNames(),
        ]);
    }

    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $name = trim((string) $request->validated('name'));
        /** @var list<string> $permissions */
        $permissions = array_values($request->validated('permissions'));
        sort($permissions);

        DB::transaction(function () use ($name, $permissions, $request): void {
            $role = Role::query()->create(['name' => $name, 'guard_name' => 'web']);
            $role->syncPermissions($permissions);
            app(RecordActivity::class)->record($request->user(), $role, 'role.created', ['name', 'permissions']);
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role created.')]);

        return to_route('roles.index');
    }

    public function edit(Role $role): Response
    {
        Gate::authorize('roles.view');
        Gate::authorize('roles.update');
        abort_unless($role->guard_name === 'web', 404);

        /** @var list<string> $baselineNames */
        $baselineNames = array_keys(config('jiro.roles'));

        return Inertia::render('roles/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'is_baseline' => in_array($role->name, $baselineNames, true),
                'permissions' => $role->permissions()->pluck('name')->sort()->values()->all(),
            ],
            'permissions' => $this->allPermissionNames(),
            'lockedPermissions' => $role->name === 'Admin' ? self::ADMIN_REQUIRED_PERMISSIONS : [],
        ]);
    }

    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    {
        abort_unless($role->guard_name === 'web', 404);

        /** @var list<string> $baselineNames */
        $baselineNames = array_keys(config('jiro.roles'));
        $isBaseline = in_array($role->name, $baselineNames, true);
        $name = trim((string) $request->validated('name'));

        if ($isBaseline && $name !== $role->name) {
            throw ValidationException::withMessages([
                'name' => __('Baseline roles cannot be renamed.'),
            ]);
        }

        /** @var list<string> $permissions */
        $permissions = array_values($request->validated('permissions'));
        sort($permissions);

        if ($role->name === 'Admin') {
            $missing = array_values(array_diff(self::ADMIN_REQUIRED_PERMISSIONS, $permissions));
            if ($missing !== []) {
                throw ValidationException::withMessages([
                    'permissions' => __('The Admin role must keep core access permissions.'),
                ]);
            }
        }

        DB::transaction(function () use ($request, $role, $name, $permissions): void {
            /** @var list<string> $previousPermissions */
            $previousPermissions = $role->permissions()->pluck('name')->sort()->values()->all();
            $changed = [];

            if ($role->name !== $name) {
                $role->name = $name;
                $role->save();
                $changed[] = 'name';
            }

            if ($previousPermissions !== $permissions) {
                $role->syncPermissions($permissions);
                $changed[] = 'permissions';
            }

            if ($changed !== []) {
                app(RecordActivity::class)->record($request->user(), $role, 'role.updated', $changed);
            }
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role updated.')]);

        return to_route('roles.index');
    }

    public function destroy(Role $role): RedirectResponse
    {
        Gate::authorize('roles.view');
        Gate::authorize('roles.update');
        abort_unless($role->guard_name === 'web', 404);

        /** @var list<string> $baselineNames */
        $baselineNames = array_keys(config('jiro.roles'));
        if (in_array($role->name, $baselineNames, true)) {
            throw ValidationException::withMessages([
                'role' => __('Baseline roles cannot be deleted.'),
            ]);
        }

        $countsTable = (string) config('permission.table_names.model_has_roles', 'model_has_roles');
        $assignedCount = DB::table($countsTable)
            ->where('role_id', $role->id)
            ->where('model_type', (new User)->getMorphClass())
            ->count();

        if ($assignedCount > 0) {
            throw ValidationException::withMessages([
                'role' => __('Reassign users before deleting this role.'),
            ]);
        }

        DB::transaction(function () use ($role): void {
            app(RecordActivity::class)->record(auth()->user(), $role, 'role.deleted');
            $role->delete();
        });

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Role deleted.')]);

        return to_route('roles.index');
    }

    /** @return list<string> */
    private function allPermissionNames(): array
    {
        /** @var list<string> $names */
        $names = Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->pluck('name')
            ->all();

        return $names;
    }
}
