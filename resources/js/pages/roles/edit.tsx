import { Head } from '@inertiajs/react';
import { RoleForm } from '@/components/role-form';
import { useI18n } from '@/lib/i18n';
import { index, update } from '@/routes/roles';

export default function EditRole({
    role,
    permissions,
    lockedPermissions,
}: {
    role: {
        id: number;
        name: string;
        is_baseline: boolean;
        permissions: string[];
    };
    permissions: string[];
    lockedPermissions: string[];
}) {
    const { t } = useI18n();

    return (
        <>
            <Head title={`${t('Edit role')} — ${role.name}`} />
            <main className="space-y-6 p-4 sm:p-6 lg:p-8">
                <header>
                    <h1 className="text-2xl font-semibold">
                        {t('Edit role')}: {role.name}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {t('Update permissions assigned to this role.')}
                    </p>
                </header>
                <RoleForm
                    action={update.url(role.id)}
                    method="put"
                    initialName={role.name}
                    initialPermissions={role.permissions}
                    allPermissions={permissions}
                    lockedPermissions={lockedPermissions}
                    isBaseline={role.is_baseline}
                    submitLabel="Save changes"
                />
            </main>
        </>
    );
}

EditRole.layout = {
    breadcrumbs: [
        { title: 'Roles & Permissions', href: index() },
        { title: 'Edit role', href: '#' },
    ],
};
