import { useForm } from '@inertiajs/react';
import { Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/lib/i18n';
import { destroy } from '@/routes/other-sessions';

export type BrowserSession = {
    id: string;
    device: string;
    is_mobile: boolean;
    ip_address: string | null;
    is_current: boolean;
    last_active: string;
};

export function ActiveSessions({ sessions }: { sessions: BrowserSession[] }) {
    const { t, locale } = useI18n();
    const [open, setOpen] = useState(false);
    const form = useForm({ current_password: '' });
    const hasOtherSessions = sessions.some((session) => !session.is_current);
    const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.delete(destroy.url(), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    };

    return (
        <div className="space-y-5 border-t pt-6">
            <Heading
                variant="small"
                title="Browser sessions"
                description="Manage and sign out your active sessions on other browsers and devices."
            />

            {sessions.length > 0 ? (
                <ul className="divide-y rounded-xl border bg-card">
                    {sessions.map((session) => {
                        const Icon = session.is_mobile ? Smartphone : Monitor;

                        return (
                            <li
                                key={session.id}
                                className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
                            >
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                    <Icon className="size-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium">
                                            {session.device}
                                        </span>
                                        {session.is_current && (
                                            <Badge variant="default">
                                                {t('This device')}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {session.ip_address ?? t('Unknown IP')}{' '}
                                        · {t('Last active')}{' '}
                                        <time dateTime={session.last_active}>
                                            {new Date(
                                                session.last_active,
                                            ).toLocaleString(dateLocale, {
                                                dateStyle: 'medium',
                                                timeStyle: 'short',
                                            })}
                                        </time>
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">
                    {t('No active sessions recorded.')}
                </p>
            )}

            <div>
                <Button
                    type="button"
                    variant="outline"
                    disabled={!hasOtherSessions}
                    onClick={() => {
                        form.clearErrors();
                        form.reset();
                        setOpen(true);
                    }}
                    data-test="open-logout-other-sessions"
                >
                    {t('Sign out other sessions')}
                </Button>
            </div>

            <Dialog
                open={open}
                onOpenChange={(next) => {
                    if (!form.processing) {
                        setOpen(next);
                        if (!next) {
                            form.clearErrors();
                            form.reset();
                        }
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('Sign out other browser sessions')}
                        </DialogTitle>
                        <DialogDescription>
                            {t(
                                'Enter your current password to confirm signing out of your other browser sessions across all devices.',
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="logout-sessions-password">
                                {t('Current password')}
                            </Label>
                            <PasswordInput
                                id="logout-sessions-password"
                                name="current_password"
                                autoComplete="current-password"
                                value={form.data.current_password}
                                onChange={(event) =>
                                    form.setData(
                                        'current_password',
                                        event.target.value,
                                    )
                                }
                                placeholder={t('Current password')}
                                required
                            />
                            <InputError
                                message={form.errors.current_password}
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setOpen(false)}
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={form.processing}
                                data-test="confirm-logout-other-sessions"
                            >
                                {form.processing && <Spinner />}
                                {t('Sign out other sessions')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
