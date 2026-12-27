import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { accountNavigation, visibleNavigation } from '@/lib/navigation';
import { useI18n } from '@/lib/i18n';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { auth } = usePage().props;
    const { t, label } = useI18n();
    const sidebarNavItems = visibleNavigation(
        accountNavigation,
        auth.permissions,
        Boolean(auth.user?.email_verified_at),
    );

    return (
        <main id="main-content" className="min-w-0 p-4 sm:p-6 lg:p-8">
            <Heading
                as="h1"
                title="Settings"
                description="Manage your profile and account settings"
            />

            <nav
                className="mb-8 flex gap-1 overflow-x-auto border-b border-border"
                aria-label={t('Settings')}
            >
                {sidebarNavItems.map((item, index) => {
                    const active = isCurrentOrParentUrl(item.href);

                    return (
                        <Link
                            key={`${toUrl(item.href)}-${index}`}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
                                active
                                    ? 'border-primary text-foreground'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                            )}
                        >
                            {item.icon && <item.icon className="size-4" />}
                            {label(item.title)}
                        </Link>
                    );
                })}
            </nav>

            <div className="max-w-2xl">
                <section className="space-y-12">{children}</section>
            </div>
        </main>
    );
}
