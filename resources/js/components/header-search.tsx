import { Link, router, usePage } from '@inertiajs/react';
import { BookOpen, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSidebar } from '@/components/ui/sidebar';
import { guides } from '@/lib/documentation';
import { useI18n } from '@/lib/i18n';
import {
    accountNavigation,
    documentationNavigation,
    systemNavigation,
    visibleNavigation,
    workspaceNavigation,
} from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { documentation } from '@/routes';

export function HeaderSearch() {
    const { auth } = usePage().props;
    const { t, label, locale } = useI18n();
    const { setOpenMobile } = useSidebar();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const [isMac, setIsMac] = useState(false);

    useEffect(() => {
        setIsMac(/mac|iphone|ipad|ipod/i.test(navigator.platform));
        const handler = (event: KeyboardEvent) => {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setQuery('');
                setActiveIndex(0);
                setOpen((value) => !value);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const entries = useMemo(
        () =>
            visibleNavigation(
                [
                    ...workspaceNavigation,
                    ...systemNavigation,
                    ...accountNavigation,
                    ...documentationNavigation,
                ],
                auth.permissions,
                Boolean(auth.user?.email_verified_at),
            ).filter((item) =>
                `${item.title} ${label(item.title)}`
                    .toLocaleLowerCase()
                    .includes(query.trim().toLocaleLowerCase()),
            ),
        [auth.permissions, auth.user?.email_verified_at, label, query],
    );

    const guideEntries = useMemo(
        () =>
            auth.user?.email_verified_at
                ? guides
                      .filter(
                          (guide) =>
                              !guide.adminOnly || auth.roles.includes('Admin'),
                      )
                      .filter((guide) =>
                          [guide.title[locale], ...guide.content[locale]]
                              .join(' ')
                              .toLocaleLowerCase()
                              .includes(query.trim().toLocaleLowerCase()),
                      )
                : [],
        [auth.roles, auth.user?.email_verified_at, locale, query],
    );

    const flatResults = useMemo(
        () => [
            ...entries.map((item) => ({
                kind: 'page' as const,
                key: `page-${item.title}`,
                href: item.href,
            })),
            ...guideEntries.map((guide) => ({
                kind: 'guide' as const,
                key: `guide-${guide.id}`,
                href: `${documentation().url}#${guide.id}`,
            })),
        ],
        [entries, guideEntries],
    );

    const safeActive =
        flatResults.length > 0
            ? Math.min(activeIndex, flatResults.length - 1)
            : -1;

    return (
        <>
            <Button
                variant="outline"
                className="size-9 shrink-0 px-0 md:h-9 md:w-72 md:justify-start md:px-3"
                aria-label={t('Search pages')}
                onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    setOpen(true);
                }}
            >
                <Search className="size-4 text-muted-foreground" />
                <span className="hidden text-muted-foreground md:inline">
                    {t('Search pages…')}
                </span>
                <kbd className="ms-auto hidden rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground md:inline">
                    {isMac ? '⌘K' : 'Ctrl K'}
                </kbd>
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[80svh] overflow-y-auto">
                    <DialogTitle>{t('Search pages')}</DialogTitle>
                    <DialogDescription>
                        {t('Find pages available to your account.')}
                    </DialogDescription>
                    <Input
                        aria-label={t('Search pages')}
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActiveIndex(0);
                        }}
                        onKeyDown={(event) => {
                            if (!flatResults.length) return;
                            if (event.key === 'ArrowDown') {
                                event.preventDefault();
                                setActiveIndex(
                                    (current) =>
                                        (current + 1) % flatResults.length,
                                );
                            } else if (event.key === 'ArrowUp') {
                                event.preventDefault();
                                setActiveIndex(
                                    (current) =>
                                        (current - 1 + flatResults.length) %
                                        flatResults.length,
                                );
                            } else if (
                                event.key === 'Enter' &&
                                safeActive >= 0
                            ) {
                                event.preventDefault();
                                const target = flatResults[safeActive];
                                setOpen(false);
                                setOpenMobile(false);
                                router.visit(target.href);
                            }
                        }}
                        placeholder={t('Search pages…')}
                    />
                    <div className="space-y-4">
                        {entries.length > 0 && (
                            <div className="space-y-1">
                                <p className="px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('Pages')}
                                </p>
                                {entries.map((item, idx) => (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        onMouseEnter={() => setActiveIndex(idx)}
                                        className={cn(
                                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-accent focus:bg-accent',
                                            safeActive === idx && 'bg-accent',
                                        )}
                                        onClick={() => {
                                            setOpen(false);
                                            setOpenMobile(false);
                                        }}
                                    >
                                        {item.icon && (
                                            <item.icon className="size-4 text-muted-foreground" />
                                        )}
                                        {label(item.title)}
                                    </Link>
                                ))}
                            </div>
                        )}
                        {guideEntries.length > 0 && (
                            <div className="space-y-1">
                                <p className="px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('Documentation')}
                                </p>
                                {guideEntries.map((guide, idx) => {
                                    const index = entries.length + idx;

                                    return (
                                        <Link
                                            key={guide.id}
                                            href={`${documentation().url}#${guide.id}`}
                                            onMouseEnter={() =>
                                                setActiveIndex(index)
                                            }
                                            className={cn(
                                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-accent focus:bg-accent',
                                                safeActive === index &&
                                                    'bg-accent',
                                            )}
                                            onClick={() => {
                                                setOpen(false);
                                                setOpenMobile(false);
                                            }}
                                        >
                                            <BookOpen className="size-4 text-muted-foreground" />
                                            {guide.title[locale]}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                        {!entries.length && !guideEntries.length && (
                            <p
                                role="status"
                                className="p-4 text-center text-sm text-muted-foreground"
                            >
                                {t('No pages found.')}
                            </p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
