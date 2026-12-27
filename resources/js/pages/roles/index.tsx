import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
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
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/lib/i18n';
import { create, destroy, edit, index } from '@/routes/roles';

type ManagedRole = {
    id: number;
    name: string;
    is_baseline: boolean;
    users_count: number;
    permissions: string[];
};

export default function RolesIndex({
    roles,
    can,
}: {
    roles: ManagedRole[];
    can: { update: boolean };
}) {
    const { t } = useI18n();
    const { errors } = usePage().props;
    const [pendingDelete, setPendingDelete] = useState<ManagedRole | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const confirmDelete = () => {
        if (!pendingDelete) {
            return;
        }
        setDeleting(true);
        router.delete(destroy.url(pendingDelete.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setPendingDelete(null);
            },
        });
    };

    return (
        <>
            <Head title={t('Roles & Permissions')} />
            <main className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            {t('Roles & Permissions')}
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                            {t(
                                'Manage role permissions. Rerunning the baseline seeder synchronizes Admin, Editor, and Viewer grants.',
                            )}
                        </p>
                    </div>
                    {can.update && (
                        <Button asChild>
                            <Link href={create()}>
                                <Plus className="size-4" />
                                {t('Create role')}
                            </Link>
                        </Button>
                    )}
                </header>

                {errors.role && <InputError message={String(errors.role)} />}

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full min-w-[640px] text-sm">
                        <caption className="sr-only">
                            {t('Roles & Permissions')}
                        </caption>
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left font-medium"
                                >
                                    {t('Role')}
                                </th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left font-medium"
                                >
                                    {t('Type')}
                                </th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left font-medium"
                                >
                                    {t('Users')}
                                </th>
                                <th
                                    scope="col"
                                    className="px-4 py-3 text-left font-medium"
                                >
                                    {t('Permissions')}
                                </th>
                                {can.update && (
                                    <th
                                        scope="col"
                                        className="px-4 py-3 text-right font-medium"
                                    >
                                        {t('Actions')}
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {roles.map((role) => {
                                const canDelete =
                                    can.update &&
                                    !role.is_baseline &&
                                    role.users_count === 0;

                                return (
                                    <tr
                                        key={role.id}
                                        className="border-b last:border-0 hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-4 font-medium">
                                            {role.name}
                                        </td>
                                        <td className="px-4 py-4">
                                            <Badge
                                                variant={
                                                    role.is_baseline
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                            >
                                                {role.is_baseline
                                                    ? t('Baseline')
                                                    : t('Custom')}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-4 text-muted-foreground">
                                            {role.users_count}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex flex-wrap gap-1.5">
                                                {role.permissions.length > 0 ? (
                                                    role.permissions.map(
                                                        (permission) => (
                                                            <code
                                                                key={permission}
                                                                className="rounded bg-muted px-1.5 py-0.5 text-[11px]"
                                                            >
                                                                {permission}
                                                            </code>
                                                        ),
                                                    )
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        {can.update && (
                                            <td className="px-4 py-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link
                                                            href={edit(role.id)}
                                                        >
                                                            <Pencil className="size-3.5" />
                                                            {t('Edit')}
                                                        </Link>
                                                    </Button>
                                                    {!role.is_baseline && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            disabled={
                                                                !canDelete
                                                            }
                                                            title={
                                                                role.users_count >
                                                                0
                                                                    ? t(
                                                                          'Reassign users before deleting this role.',
                                                                      )
                                                                    : t(
                                                                          'Delete role',
                                                                      )
                                                            }
                                                            onClick={() =>
                                                                setPendingDelete(
                                                                    role,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-3.5 text-destructive" />
                                                            <span className="sr-only">
                                                                {t(
                                                                    'Delete role',
                                                                )}
                                                            </span>
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Dialog
                    open={pendingDelete !== null}
                    onOpenChange={(open) => {
                        if (!open && !deleting) {
                            setPendingDelete(null);
                        }
                    }}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{t('Delete role?')}</DialogTitle>
                            <DialogDescription>
                                {t(
                                    'This permanently removes the custom role. This cannot be undone.',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                disabled={deleting}
                                onClick={() => setPendingDelete(null)}
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={deleting}
                                onClick={confirmDelete}
                            >
                                {deleting && <Spinner />}
                                {t('Confirm deletion')}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </main>
        </>
    );
}

RolesIndex.layout = {
    breadcrumbs: [{ title: 'Roles & Permissions', href: index() }],
};
