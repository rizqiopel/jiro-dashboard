<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RoleManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_non_admin_roles_cannot_access_role_management(): void
    {
        $role = Role::findByName('Viewer', 'web');

        foreach (['Viewer', 'Editor'] as $roleName) {
            $user = User::factory()->create();
            $user->assignRole($roleName);

            $this->actingAs($user)->get(route('roles.index'))->assertForbidden();
            $this->actingAs($user)->get(route('roles.create'))->assertForbidden();
            $this->actingAs($user)->post(route('roles.store'), ['name' => 'Custom', 'permissions' => []])->assertForbidden();
            $this->actingAs($user)->get(route('roles.edit', $role))->assertForbidden();
            $this->actingAs($user)->put(route('roles.update', $role), ['name' => 'Viewer', 'permissions' => ['dashboard.view']])->assertForbidden();
            $this->actingAs($user)->delete(route('roles.destroy', $role))->assertForbidden();
        }
    }

    public function test_admin_can_create_assign_update_and_delete_custom_role(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Admin');

        $this->actingAs($admin)
            ->post(route('roles.store'), [
                'name' => 'Auditor',
                'permissions' => ['dashboard.view', 'activity.view'],
            ])
            ->assertRedirect(route('roles.index'));

        $auditor = Role::findByName('Auditor', 'web');
        $this->assertTrue($auditor->hasPermissionTo('activity.view'));
        $this->assertFalse($auditor->hasPermissionTo('projects.delete'));
        $this->assertTrue(ActivityLog::query()->where('event', 'role.created')->where('subject_id', $auditor->id)->exists());

        $this->actingAs($admin)
            ->get(route('roles.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('roles/index')
                ->has('roles', 4));

        // Custom roles are immediately assignable through User Management.
        $this->actingAs($admin)
            ->post(route('users.store'), [
                'name' => 'External Auditor',
                'email' => 'auditor@example.com',
                'role' => 'Auditor',
                'is_active' => true,
            ])
            ->assertRedirect(route('users.index'));

        $auditorUser = User::where('email', 'auditor@example.com')->firstOrFail();
        $this->assertTrue($auditorUser->hasRole('Auditor'));

        // Cannot delete while assigned to a user.
        $this->actingAs($admin)
            ->from(route('roles.index'))
            ->delete(route('roles.destroy', $auditor))
            ->assertSessionHasErrors('role');

        // Reassign user away, rename and update permissions, then delete.
        $auditorUser->syncRoles(['Viewer']);

        $this->actingAs($admin)
            ->put(route('roles.update', $auditor), [
                'name' => 'Read Auditor',
                'permissions' => ['dashboard.view'],
            ])
            ->assertRedirect(route('roles.index'));

        $auditor->refresh();
        $this->assertSame('Read Auditor', $auditor->name);
        $this->assertSame(['dashboard.view'], $auditor->permissions->pluck('name')->all());
        $this->assertTrue(ActivityLog::query()->where('event', 'role.updated')->where('subject_id', $auditor->id)->exists());

        $this->actingAs($admin)
            ->delete(route('roles.destroy', $auditor))
            ->assertRedirect(route('roles.index'));

        $this->assertNull(Role::query()->find($auditor->id));
        $this->assertTrue(ActivityLog::query()->where('event', 'role.deleted')->where('subject_id', $auditor->id)->exists());
    }

    public function test_baseline_roles_cannot_be_renamed_or_deleted_and_admin_keeps_core_permissions(): void
    {
        $adminUser = User::factory()->create();
        $adminUser->assignRole('Admin');

        $adminRole = Role::findByName('Admin', 'web');
        $viewerRole = Role::findByName('Viewer', 'web');

        $this->actingAs($adminUser)
            ->from(route('roles.edit', $viewerRole))
            ->put(route('roles.update', $viewerRole), [
                'name' => 'Renamed Viewer',
                'permissions' => ['dashboard.view'],
            ])
            ->assertSessionHasErrors('name');

        $this->actingAs($adminUser)
            ->from(route('roles.index'))
            ->delete(route('roles.destroy', $viewerRole))
            ->assertSessionHasErrors('role');

        $this->actingAs($adminUser)
            ->from(route('roles.edit', $adminRole))
            ->put(route('roles.update', $adminRole), [
                'name' => 'Admin',
                'permissions' => ['dashboard.view'],
            ])
            ->assertSessionHasErrors('permissions');

        $this->assertTrue($adminRole->fresh()->hasPermissionTo('roles.update'));
    }

    public function test_unknown_permissions_are_rejected(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Admin');

        $this->actingAs($admin)
            ->post(route('roles.store'), [
                'name' => 'Sneaky',
                'permissions' => ['does.not.exist'],
            ])
            ->assertSessionHasErrors('permissions.0');

        $this->assertDatabaseMissing('roles', ['name' => 'Sneaky']);
    }
}
