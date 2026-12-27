<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_public_welcome_page_renders(): void
    {
        $response = $this->get(route('home'));

        $response->assertOk();
    }

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard(): void
    {
        $user = User::factory()->create();
        $this->seed(RolesAndPermissionsSeeder::class);
        $user->assignRole('Viewer');
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_admin_receives_live_project_user_and_activity_summaries(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $admin = User::factory()->create(['is_active' => true]);
        $admin->assignRole('Admin');
        User::factory()->unverified()->create(['is_active' => true]);
        User::factory()->create(['is_active' => false]);

        $projects = Project::factory()->count(4)->create(['status' => 'active']);
        Project::factory()->count(2)->create(['status' => 'archived']);
        $newest = $projects->firstOrFail();
        $newest->forceFill(['updated_at' => now()->addMinute()])->save();

        foreach (range(1, 6) as $index) {
            ActivityLog::factory()->create([
                'actor_id' => $index === 6 ? null : $admin->id,
                'event' => 'project.updated',
                'subject_type' => 'project',
                'subject_id' => $newest->id,
                'changed_fields' => ['name'],
            ]);
        }

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('projectSummary.total', 6)
                ->where('projectSummary.active', 4)
                ->where('projectSummary.archived', 2)
                ->has('projectSummary.recent', 5)
                ->where('projectSummary.recent.0.id', $newest->id)
                ->where('userSummary.total', 3)
                ->where('userSummary.active', 2)
                ->where('userSummary.inactive', 1)
                ->where('userSummary.unverified', 1)
                ->has('recentActivities', 5)
                ->where('recentActivities.0.actor', null)
                ->missing('recentActivities.0.changed_fields')
                ->has('recentActivities.1.actor', fn (Assert $actor) => $actor
                    ->where('id', $admin->id)
                    ->where('name', $admin->name)
                    ->etc())
            );
    }

    public function test_viewer_and_editor_only_receive_permitted_summaries(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        Project::factory()->create(['status' => 'active']);
        ActivityLog::factory()->create();

        foreach (['Viewer', 'Editor'] as $role) {
            $user = User::factory()->create();
            $user->assignRole($role);

            $this->actingAs($user)
                ->get(route('dashboard'))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('dashboard')
                    ->where('projectSummary.total', 1)
                    ->where('userSummary', null)
                    ->where('recentActivities', null)
                );
        }
    }

    public function test_dashboard_only_permission_omits_module_summaries(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $user = User::factory()->create();
        $user->givePermissionTo('dashboard.view');

        Project::factory()->create();
        ActivityLog::factory()->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('projectSummary', null)
                ->where('userSummary', null)
                ->where('recentActivities', null)
            );
    }
}
