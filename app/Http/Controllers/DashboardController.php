<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $projectSummary = null;
        if ($user->can('projects.view')) {
            /** @var array<string, int|string> $counts */
            $counts = Project::query()
                ->selectRaw('status, COUNT(*) as aggregate')
                ->groupBy('status')
                ->pluck('aggregate', 'status')
                ->all();

            $active = (int) ($counts['active'] ?? 0);
            $archived = (int) ($counts['archived'] ?? 0);

            $projectSummary = [
                'total' => $active + $archived,
                'active' => $active,
                'archived' => $archived,
                'recent' => Project::query()
                    ->select(['id', 'name', 'status', 'updated_at'])
                    ->orderByDesc('updated_at')
                    ->orderByDesc('id')
                    ->limit(5)
                    ->get(),
            ];
        }

        $userSummary = null;
        if ($user->can('users.view')) {
            $userSummary = [
                'total' => User::query()->count(),
                'active' => User::query()->where('is_active', true)->count(),
                'inactive' => User::query()->where('is_active', false)->count(),
                'unverified' => User::query()
                    ->where('is_active', true)
                    ->whereNull('email_verified_at')
                    ->count(),
            ];
        }

        $recentActivities = null;
        if ($user->can('activity.view')) {
            $recentActivities = ActivityLog::query()
                ->select(['id', 'actor_id', 'event', 'subject_type', 'subject_id', 'created_at'])
                ->with('actor:id,name')
                ->orderByDesc('id')
                ->limit(5)
                ->get();
        }

        return Inertia::render('dashboard', [
            'projectSummary' => $projectSummary,
            'userSummary' => $userSummary,
            'recentActivities' => $recentActivities,
        ]);
    }
}
