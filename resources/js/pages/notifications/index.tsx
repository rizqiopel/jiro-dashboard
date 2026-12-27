import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Bell, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index, read, readAll, destroy } from '@/routes/notifications';
import type { Paginated } from '@/types/project';

type WorkspaceNotification = {
    id: string;
    read_at: string | null;
    created_at: string;
    data: {
        event: string;
        subject_type: string;
        subject_id: number;
        changed_fields: string[];
    };
};
const eventTitles: Record<string, TranslationKey> = {
    'project.created': 'A project was created.',
    'project.updated': 'A project was updated.',
    'project.deleted': 'A project was deleted.',
    'user.created': 'Your account was created.',
    'user.updated': 'Your account was updated.',
    'user.password-link-sent': 'A password link was sent for your account.',
};
function NotificationActions({
    notification,
}: {
    notification: WorkspaceNotification;
}) {
    const { t } = useI18n();
    const form = useForm({});
    const [open, setOpen] = useState(false);
    return (
        <div className="flex gap-2">
            {!notification.read_at && (
                <Button
                    size="sm"
                    variant="outline"
                    disabled={form.processing}
                    onClick={() =>
                        form.patch(read(notification.id).url, {
                            preserveScroll: true,
                        })
                    }
                >
                    {t('Mark as read')}
                </Button>
            )}
            <Dialog
                open={open}
                onOpenChange={(value) => {
                    if (!form.processing) setOpen(value);
                }}
            >
                <DialogTrigger asChild>
                    <Button
                        size="sm"
                        variant="ghost"
                        disabled={form.processing}
                    >
                        {t('Delete')}
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogTitle>{t('Delete notification?')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'This removes this notification from your inbox only.',
                        )}
                    </DialogDescription>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            disabled={form.processing}
                            onClick={() => setOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={form.processing}
                            onClick={() =>
                                form.delete(destroy(notification.id).url, {
                                    preserveScroll: true,
                                    onSuccess: () => setOpen(false),
                                })
                            }
                        >
                            {t('Delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
export default function Notifications({
    notifications,
    filters,
}: {
    notifications: Paginated<WorkspaceNotification>;
    filters: { status: string };
}) {
    const { t, locale } = useI18n();
    const { unreadNotificationCount, errors } = usePage().props;
    const allForm = useForm({});
    const [pending, setPending] = useState(false);
    const visit = (url: string) =>
        router.get(
            url,
            {},
            {
                preserveState: false,
                preserveScroll: true,
                onStart: () => setPending(true),
                onFinish: () => setPending(false),
            },
        );
    return (
        <>
            <Head title={t('Notifications')} />
            <main
                id="main-content"
                className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8"
            >
                <PageHeader
                    title={t('Notifications')}
                    description={t(
                        'Updates for your account. Opening the inbox does not mark them as read.',
                    )}
                    actions={
                        <Button
                            variant="outline"
                            disabled={
                                allForm.processing ||
                                unreadNotificationCount === 0
                            }
                            onClick={() =>
                                allForm.post(readAll().url, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            {t('Mark all as read')}
                        </Button>
                    }
                />
                <div className="flex flex-wrap items-center gap-3">
                    <NativeSelect
                        aria-label={t('Notification status')}
                        disabled={pending}
                        value={filters.status}
                        onChange={(event) =>
                            visit(
                                index({
                                    query: {
                                        status: event.target.value,
                                        page: 1,
                                    },
                                }).url,
                            )
                        }
                    >
                        <option value="">{t('All statuses')}</option>
                        <option value="unread">{t('Unread')}</option>
                        <option value="read">{t('Read')}</option>
                    </NativeSelect>
                    <Button
                        variant="ghost"
                        disabled={pending}
                        onClick={() =>
                            visit(
                                index({ query: { status: filters.status } })
                                    .url,
                            )
                        }
                    >
                        <RefreshCw className="size-4" />
                        {t('Refresh')}
                    </Button>
                </div>
                {Object.entries(errors).map(([key, value]) => (
                    <InputError key={key} message={String(value)} />
                ))}
                <div className="space-y-4" aria-busy={pending}>
                    <div
                        role="status"
                        aria-live="polite"
                        className={cn(
                            'flex items-center gap-2 text-xs text-muted-foreground',
                            pending ? 'h-5' : 'sr-only',
                        )}
                    >
                        {pending && (
                            <>
                                <Spinner />
                                {t('Loading results…')}
                            </>
                        )}
                    </div>
                    <div
                        className={cn(
                            'overflow-hidden rounded-xl border bg-card transition-opacity',
                            pending && 'opacity-60',
                        )}
                    >
                        {notifications.data.length > 0 ? (
                            <ul className="divide-y">
                                {notifications.data.map((notification) => {
                                    const unread = !notification.read_at;

                                    return (
                                        <li
                                            key={notification.id}
                                            className={cn(
                                                'flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between',
                                                unread && 'bg-primary/5',
                                            )}
                                        >
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p
                                                        className={cn(
                                                            'text-sm',
                                                            unread &&
                                                                'font-semibold',
                                                        )}
                                                    >
                                                        {t(
                                                            eventTitles[
                                                                notification
                                                                    .data.event
                                                            ] ??
                                                                'Workspace update',
                                                        )}
                                                    </p>
                                                    <Badge
                                                        variant={
                                                            unread
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {t(
                                                            unread
                                                                ? 'Unread'
                                                                : 'Read',
                                                        )}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {
                                                        notification.data
                                                            .subject_type
                                                    }{' '}
                                                    #
                                                    {
                                                        notification.data
                                                            .subject_id
                                                    }
                                                    {notification.data
                                                        .changed_fields.length >
                                                        0 &&
                                                        ` · ${notification.data.changed_fields.join(', ')}`}
                                                </p>
                                                <time
                                                    dateTime={
                                                        notification.created_at
                                                    }
                                                    className="block text-xs text-muted-foreground"
                                                >
                                                    {new Date(
                                                        notification.created_at,
                                                    ).toLocaleString(
                                                        locale === 'id'
                                                            ? 'id-ID'
                                                            : 'en-US',
                                                    )}
                                                </time>
                                            </div>
                                            <div className="shrink-0">
                                                <NotificationActions
                                                    notification={notification}
                                                />
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <EmptyState
                                icon={Bell}
                                title={t('No notifications found.')}
                                action={
                                    filters.status ? (
                                        <Button
                                            variant="outline"
                                            onClick={() => visit(index().url)}
                                        >
                                            {t('Reset filters')}
                                        </Button>
                                    ) : undefined
                                }
                            />
                        )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <p className="text-muted-foreground">
                            {t('Results')}: {notifications.from ?? 0}–
                            {notifications.to ?? 0} / {notifications.total} ·{' '}
                            {t('Page')} {notifications.current_page} /{' '}
                            {notifications.last_page}
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={
                                    pending || !notifications.prev_page_url
                                }
                                onClick={() =>
                                    notifications.prev_page_url &&
                                    visit(notifications.prev_page_url)
                                }
                            >
                                {t('Previous')}
                            </Button>
                            <Button
                                variant="outline"
                                disabled={
                                    pending || !notifications.next_page_url
                                }
                                onClick={() =>
                                    notifications.next_page_url &&
                                    visit(notifications.next_page_url)
                                }
                            >
                                {t('Next')}
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
Notifications.layout = {
    breadcrumbs: [{ title: 'Notifications', href: index() }],
};
