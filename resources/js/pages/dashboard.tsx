import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Bell,
    Check,
    Folder,
    History,
    Plus,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getActivityEventLabel } from '@/lib/activity';
import { useI18n } from '@/lib/i18n';
import { accountNavigation, visibleNavigation } from '@/lib/navigation';
import { dashboard } from '@/routes';
import { index as activityIndex } from '@/routes/activity';
import { index as notificationsIndex } from '@/routes/notifications';
import { edit as profile } from '@/routes/profile';
import {
    create as createProject,
    index as projectsIndex,
    show as showProject,
} from '@/routes/projects';
import { index as usersIndex } from '@/routes/users';

type RecentProject = {
    id: number;
    name: string;
    status: 'active' | 'archived';
    updated_at: string;
};

type ProjectSummary = {
    total: number;
    active: number;
    archived: number;
    recent: RecentProject[];
};

type UserSummary = {
    total: number;
    active: number;
    inactive: number;
    unverified: number;
};

type RecentActivity = {
    id: number;
    event: string;
    subject_type: string;
    subject_id: number;
    actor: { id: number; name: string } | null;
    created_at: string;
};

type DashboardProps = {
    projectSummary: ProjectSummary | null;
    userSummary: UserSummary | null;
    recentActivities: RecentActivity[] | null;
};

export default function Dashboard({
    projectSummary,
    userSummary,
    recentActivities,
}: DashboardProps) {
    const { auth, branding, environment, unreadNotificationCount } =
        usePage().props;
    const { t, label, locale } = useI18n();
    const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';
    const shortcuts = visibleNavigation(
        accountNavigation,
        auth.permissions,
        Boolean(auth.user?.email_verified_at),
    );
    const canCreateProject = auth.permissions.includes('projects.create');

    const formatDateTime = (iso: string) =>
        new Date(iso).toLocaleString(dateLocale, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });

    return (
        <>
            <Head title={t('Overview')} />
            <main
                id="main-content"
                className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8"
            >
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div className="min-w-0 space-y-2">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            {t(
                                environment === 'local'
                                    ? 'Development workspace'
                                    : 'Application workspace',
                            )}
                        </p>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            {t('Welcome back')},{' '}
                            <span className="break-words">
                                {auth.user.name}
                            </span>
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {label(branding.tagline)}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {canCreateProject && (
                            <Button asChild>
                                <Link href={createProject()}>
                                    <Plus className="size-4" />
                                    {t('Create project')}
                                </Link>
                            </Button>
                        )}
                        {projectSummary ? (
                            <Button variant="outline" asChild>
                                <Link href={projectsIndex()}>
                                    {t('Explore projects')}
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </Button>
                        ) : (
                            <Button variant="outline" asChild>
                                <Link href={profile()}>
                                    {t('Account settings')}
                                    <ArrowUpRight className="size-4" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </header>

                <section
                    aria-label={t('Overview')}
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    {projectSummary !== null && (
                        <Link
                            href={projectsIndex()}
                            className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/50"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    {t('Total projects')}
                                </p>
                                <Folder className="size-4 text-primary" />
                            </div>
                            <p className="mt-3 text-3xl font-semibold tracking-tight">
                                {projectSummary.total}
                            </p>
                            <p className="mt-2 text-xs text-muted-foreground">
                                {projectSummary.active} {t('active')} ·{' '}
                                {projectSummary.archived} {t('archived')}
                            </p>
                        </Link>
                    )}

                    {userSummary !== null && (
                        <Link
                            href={usersIndex()}
                            className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/50"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    {t('Total users')}
                                </p>
                                <Users className="size-4 text-primary" />
                            </div>
                            <p className="mt-3 text-3xl font-semibold tracking-tight">
                                {userSummary.total}
                            </p>
                            <p className="mt-2 text-xs text-muted-foreground">
                                {userSummary.active} {t('active')} ·{' '}
                                {userSummary.inactive} {t('inactive')}
                                {userSummary.unverified > 0 &&
                                    ` · ${userSummary.unverified} ${t('unverified')}`}
                            </p>
                        </Link>
                    )}

                    <Link
                        href={notificationsIndex()}
                        className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/50"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm text-muted-foreground">
                                {t('Unread notifications')}
                            </p>
                            <Bell className="size-4 text-primary" />
                        </div>
                        <p className="mt-3 text-3xl font-semibold tracking-tight">
                            {unreadNotificationCount}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">
                            {unreadNotificationCount > 0
                                ? t('View inbox')
                                : t('All caught up.')}
                        </p>
                    </Link>

                    <div className="rounded-xl border bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm text-muted-foreground">
                                {t('Available permissions')}
                            </p>
                            <ShieldCheck className="size-4 text-primary" />
                        </div>
                        <p className="mt-3 text-3xl font-semibold tracking-tight">
                            {auth.permissions.length}
                        </p>
                        <p className="mt-2 truncate text-xs text-muted-foreground">
                            {auth.roles.length
                                ? auth.roles.join(', ')
                                : t('No role assigned')}
                        </p>
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="min-w-0 space-y-6 lg:col-span-2">
                        {projectSummary !== null && (
                            <Card>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <h2 className="font-semibold">
                                            {t('Recent projects')}
                                        </h2>
                                        <Link
                                            href={projectsIndex()}
                                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                        >
                                            {t('View all')}
                                            <ArrowUpRight className="size-3.5" />
                                        </Link>
                                    </div>
                                    {projectSummary.recent.length > 0 ? (
                                        <ul className="divide-y">
                                            {projectSummary.recent.map(
                                                (project) => (
                                                    <li key={project.id}>
                                                        <Link
                                                            href={showProject(
                                                                project.id,
                                                            )}
                                                            className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:text-primary"
                                                        >
                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-medium">
                                                                    {
                                                                        project.name
                                                                    }
                                                                </p>
                                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                                    {t(
                                                                        'Updated',
                                                                    )}
                                                                    :{' '}
                                                                    <time
                                                                        dateTime={
                                                                            project.updated_at
                                                                        }
                                                                    >
                                                                        {formatDateTime(
                                                                            project.updated_at,
                                                                        )}
                                                                    </time>
                                                                </p>
                                                            </div>
                                                            <Badge
                                                                variant={
                                                                    project.status ===
                                                                    'active'
                                                                        ? 'default'
                                                                        : 'secondary'
                                                                }
                                                            >
                                                                {t(
                                                                    project.status ===
                                                                        'active'
                                                                        ? 'Active'
                                                                        : 'Archived',
                                                                )}
                                                            </Badge>
                                                        </Link>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : (
                                        <div className="rounded-lg border border-dashed p-6 text-center">
                                            <p className="text-sm text-muted-foreground">
                                                {t('No projects yet.')}
                                            </p>
                                            {canCreateProject && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                    className="mt-3"
                                                >
                                                    <Link
                                                        href={createProject()}
                                                    >
                                                        {t(
                                                            'Create your first project',
                                                        )}
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {recentActivities !== null && (
                            <Card>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <History className="size-4 text-primary" />
                                            <h2 className="font-semibold">
                                                {t('Recent activity')}
                                            </h2>
                                        </div>
                                        <Link
                                            href={activityIndex()}
                                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                        >
                                            {t('View all')}
                                            <ArrowUpRight className="size-3.5" />
                                        </Link>
                                    </div>
                                    {recentActivities.length > 0 ? (
                                        <ul className="divide-y">
                                            {recentActivities.map(
                                                (activity) => (
                                                    <li
                                                        key={activity.id}
                                                        className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm"
                                                    >
                                                        <div className="min-w-0 flex-1 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-medium text-foreground">
                                                                    {getActivityEventLabel(
                                                                        activity.event,
                                                                        t,
                                                                    )}
                                                                </span>
                                                                <code className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                                                                    {
                                                                        activity.event
                                                                    }
                                                                </code>
                                                                <span className="text-xs text-muted-foreground">
                                                                    {
                                                                        activity.subject_type
                                                                    }{' '}
                                                                    #
                                                                    {
                                                                        activity.subject_id
                                                                    }
                                                                </span>
                                                            </div>
                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {activity.actor
                                                                    ?.name ??
                                                                    t(
                                                                        'Deleted account',
                                                                    )}
                                                            </p>
                                                        </div>
                                                        <time
                                                            dateTime={
                                                                activity.created_at
                                                            }
                                                            className="shrink-0 text-xs text-muted-foreground"
                                                        >
                                                            {formatDateTime(
                                                                activity.created_at,
                                                            )}
                                                        </time>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : (
                                        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                            {t('No activity recorded.')}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {projectSummary === null &&
                            recentActivities === null && (
                                <Card>
                                    <CardContent className="space-y-2">
                                        <h2 className="font-semibold">
                                            {t(
                                                'Your workspace, ready to grow.',
                                            )}
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            {t(
                                                'Start with a solid foundation. Add the modules your application needs, at your own pace.',
                                            )}
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardContent className="space-y-5">
                                <h2 className="font-semibold">
                                    {t('Your access')}
                                </h2>
                                <div>
                                    <p className="mb-2 text-xs text-muted-foreground">
                                        {t('Assigned roles')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {auth.roles.length ? (
                                            auth.roles.map((role) => (
                                                <Badge
                                                    key={role}
                                                    variant="secondary"
                                                >
                                                    {role}
                                                </Badge>
                                            ))
                                        ) : (
                                            <p className="text-sm">
                                                {t('No role assigned')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {auth.user.email_verified_at && (
                                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Check className="size-4 text-primary" />
                                        {t('Your email is verified.')}
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="space-y-3">
                                <h2 className="font-semibold">
                                    {t('Quick access')}
                                </h2>
                                <div className="space-y-2">
                                    {shortcuts.map((item) => (
                                        <Link
                                            key={item.title}
                                            href={item.href}
                                            className="group flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-colors hover:border-primary/50"
                                        >
                                            {item.icon && (
                                                <item.icon className="size-4 shrink-0 text-primary" />
                                            )}
                                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                                {label(item.title)}
                                            </span>
                                            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Overview', href: dashboard() }] };
