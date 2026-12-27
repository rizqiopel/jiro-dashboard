import { Head, Link, usePage } from '@inertiajs/react';
import {
    Bell,
    Folder,
    History,
    KeyRound,
    Languages,
    LayoutDashboard,
    Palette,
    ShieldCheck,
    SlidersHorizontal,
    Users,
} from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { PreferencesControls } from '@/components/preferences-controls';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { dashboard, login } from '@/routes';
import { edit } from '@/routes/profile';

export default function Welcome() {
    const { auth, branding, support } = usePage().props;
    const { t, label } = useI18n();
    const canOpenDashboard =
        Boolean(auth.user?.email_verified_at) &&
        auth.permissions.includes('dashboard.view');

    const primaryHref = canOpenDashboard
        ? dashboard()
        : auth.user
          ? edit()
          : login();
    const primaryLabel = t(
        canOpenDashboard
            ? 'Go to dashboard'
            : auth.user
              ? 'Account settings'
              : 'Log in',
    );

    const modules = [
        {
            icon: ShieldCheck,
            title: t('Access & Security'),
            description: t(
                'Fortify authentication, email verification, TOTP 2FA with recovery codes, and active browser session management.',
            ),
        },
        {
            icon: KeyRound,
            title: t('Custom Roles & Permissions'),
            description: t(
                'Baseline Admin, Editor, and Viewer roles plus a dedicated role builder with server-side policy enforcement.',
            ),
        },
        {
            icon: SlidersHorizontal,
            title: t('Workspace Operations'),
            description: t(
                'Project CRUD, read-only activity log, per-user notification inbox, and database-backed application settings.',
            ),
        },
        {
            icon: Languages,
            title: t('Bilingual & Themable'),
            description: t(
                'Indonesian and English locales, light/dark/system mode, five accent colors, independent sidebar theme, and corner radius.',
            ),
        },
    ];

    const previewNav = [
        { icon: LayoutDashboard, label: t('Overview'), active: true },
        { icon: Folder, label: t('Projects'), active: false },
        { icon: Users, label: t('Users'), active: false },
        { icon: ShieldCheck, label: t('Roles'), active: false },
        { icon: History, label: t('Activity Log'), active: false },
        { icon: Bell, label: t('Notifications'), active: false },
    ];

    const previewChecks = [
        { label: t('Access control'), value: t('Roles') },
        { label: t('Session security'), value: '2FA / TOTP' },
        { label: t('Audit trail'), value: t('Enforced') },
        { label: t('Theme tokens'), value: 'Light / Dark' },
    ];

    return (
        <>
            <Head title={branding.name} />
            <div className="flex min-h-svh flex-col bg-background text-foreground">
                <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                {branding.logo ? (
                                    <img
                                        src={branding.logo}
                                        alt=""
                                        width={22}
                                        height={22}
                                        className="size-[22px] object-contain"
                                    />
                                ) : (
                                    <AppLogoIcon className="size-[22px] text-primary" />
                                )}
                            </span>
                            <span className="truncate font-semibold tracking-tight">
                                {branding.name}
                            </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            <PreferencesControls />
                            <Button
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href={primaryHref}>{primaryLabel}</Link>
                            </Button>
                        </div>
                    </div>
                </header>

                <main id="main-content" className="flex-1">
                    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16 lg:px-8 lg:py-24">
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                                    {t(
                                        'A clean foundation for your internal workspace',
                                    )}
                                </h1>
                                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    {label(branding.tagline)}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button size="lg" asChild>
                                    <Link href={primaryHref}>
                                        {primaryLabel}
                                    </Link>
                                </Button>
                                {!auth.user && (
                                    <Badge
                                        variant="outline"
                                        className="h-7 px-3"
                                    >
                                        {t('Closed registration')}
                                    </Badge>
                                )}
                            </div>

                            {!auth.user && (
                                <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                                    {t(
                                        'Access is managed by your administrator. Public registration is disabled.',
                                    )}
                                </p>
                            )}
                        </div>

                        <div
                            aria-hidden="true"
                            className="overflow-hidden rounded-2xl border bg-card shadow-sm"
                        >
                            <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
                                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                                    <AppLogoIcon className="size-4 text-primary" />
                                    <span>{branding.name}</span>
                                </div>
                                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                    <Palette className="size-3.5" />
                                    {t('Workspace architecture')}
                                </span>
                            </div>

                            <div className="grid sm:grid-cols-[170px_minmax(0,1fr)]">
                                <div className="hidden space-y-1 bg-sidebar p-3 text-sidebar-foreground sm:block">
                                    {previewNav.map((item) => (
                                        <div
                                            key={item.label}
                                            className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs ${
                                                item.active
                                                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground ring-1 ring-sidebar-primary/25'
                                                    : 'text-sidebar-muted-foreground'
                                            }`}
                                        >
                                            <item.icon className="size-3.5 shrink-0" />
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4 p-5">
                                    <div className="space-y-1">
                                        <p className="text-sm font-semibold">
                                            {t('Overview')}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {t(
                                                'Server-enforced roles and permissions',
                                            )}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        {previewChecks.map((row) => (
                                            <div
                                                key={row.label}
                                                className="rounded-lg border bg-background p-3"
                                            >
                                                <p className="text-[11px] text-muted-foreground">
                                                    {row.label}
                                                </p>
                                                <p className="mt-1 text-xs font-semibold text-foreground">
                                                    {row.value}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
                                        <Badge variant="secondary">Admin</Badge>
                                        <Badge variant="outline">Editor</Badge>
                                        <Badge variant="outline">Viewer</Badge>
                                        <span className="ms-auto font-mono text-[11px] text-muted-foreground">
                                            id / en
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-t border-border bg-muted/30">
                        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-20">
                            <div className="space-y-2">
                                <h2 className="text-2xl font-semibold tracking-tight">
                                    {t('Built-in modules')}
                                </h2>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {t(
                                        'Everything ready out of the box, with no demo clutter or hidden magic.',
                                    )}
                                </p>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                {modules.map((item) => (
                                    <div
                                        key={item.title}
                                        className="space-y-2.5 border-t border-border pt-4 sm:border-t-0 sm:pt-0"
                                    >
                                        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <item.icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <h3 className="text-base font-semibold">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            {item.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-border">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:px-6 lg:px-8">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="font-medium text-foreground">
                                {branding.name}
                            </span>
                            <span>
                                {t('Starter version')} {support.version}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            {support.email && (
                                <a
                                    href={`mailto:${support.email}`}
                                    className="underline underline-offset-4 hover:text-foreground"
                                >
                                    {support.email}
                                </a>
                            )}
                            {support.url && (
                                <a
                                    href={support.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline underline-offset-4 hover:text-foreground"
                                >
                                    {t('Open support website')}
                                </a>
                            )}
                            <Link
                                href={primaryHref}
                                className="font-medium text-foreground hover:text-primary"
                            >
                                {primaryLabel}
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
