import { Link, usePage } from '@inertiajs/react';
import { History, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { PreferencesControls } from '@/components/preferences-controls';
import { useI18n } from '@/lib/i18n';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title = '',
    description = '',
}: AuthLayoutProps) {
    const { branding, support } = usePage().props;
    const { t, label } = useI18n();

    const highlights = [
        { icon: ShieldCheck, text: t('Server-enforced roles and permissions') },
        {
            icon: SlidersHorizontal,
            text: t('TOTP two-factor and active session control'),
        },
        { icon: History, text: t('Audit log and bilingual interface') },
    ];

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex xl:p-12">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-28 -bottom-28 size-96 rounded-full opacity-20 blur-3xl"
                    style={{ background: 'var(--sidebar-primary)' }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-30"
                    style={{ background: 'var(--sidebar-primary)' }}
                />

                <Link
                    href={home()}
                    className="relative z-10 inline-flex w-fit items-center gap-3 rounded-lg text-base font-semibold tracking-tight focus-visible:outline-sidebar-ring"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-accent ring-1 ring-sidebar-border">
                        {branding.logo ? (
                            <img
                                src={branding.logo}
                                alt=""
                                width={24}
                                height={24}
                                className="size-6 object-contain"
                            />
                        ) : (
                            <AppLogoIcon className="size-6 text-sidebar-primary" />
                        )}
                    </span>
                    <span>{branding.name}</span>
                </Link>

                <div className="relative z-10 max-w-md space-y-8">
                    <div className="space-y-3">
                        <p className="text-xs font-medium tracking-widest text-sidebar-muted-foreground uppercase">
                            {t('Protected workspace')}
                        </p>
                        <h2 className="text-3xl leading-tight font-semibold tracking-tight">
                            {t(
                                'A clean foundation for your internal workspace',
                            )}
                        </h2>
                        <p className="text-sm leading-relaxed text-sidebar-muted-foreground">
                            {label(branding.tagline)}
                        </p>
                    </div>

                    <ul className="space-y-3.5 border-t border-sidebar-border pt-6">
                        {highlights.map(({ icon: Icon, text }) => (
                            <li
                                key={text}
                                className="flex items-center gap-3 text-sm text-sidebar-foreground/90"
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                                    <Icon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span>{text}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-sidebar-muted-foreground">
                    <span>{branding.name}</span>
                    <span>
                        {t('Starter version')} {support.version}
                    </span>
                </div>
            </aside>

            <div className="flex min-h-svh flex-col">
                <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-8">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight lg:invisible"
                    >
                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                            {branding.logo ? (
                                <img
                                    src={branding.logo}
                                    alt=""
                                    width={20}
                                    height={20}
                                    className="size-5 object-contain"
                                />
                            ) : (
                                <AppLogoIcon className="size-5 text-primary" />
                            )}
                        </span>
                        <span>{branding.name}</span>
                    </Link>
                    <PreferencesControls />
                </header>

                <main
                    id="main-content"
                    className="flex flex-1 flex-col items-center justify-center px-4 pt-4 pb-10 sm:px-8"
                >
                    <div className="w-full max-w-[400px] space-y-6 rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
                        <div className="space-y-1.5">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {label(title)}
                            </h1>
                            {description && (
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {label(description)}
                                </p>
                            )}
                        </div>
                        {children}
                    </div>

                    <div className="mt-6 max-w-[400px] space-y-1 text-center text-xs text-muted-foreground">
                        <p>
                            {t(
                                'Access is managed by your administrator. Public registration is disabled.',
                            )}
                        </p>
                        {support.email && (
                            <p>
                                {t('Need access?')}{' '}
                                <a
                                    href={`mailto:${support.email}`}
                                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                                >
                                    {support.email}
                                </a>
                            </p>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
