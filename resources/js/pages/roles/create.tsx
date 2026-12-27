import { Head } from '@inertiajs/react';
import { RoleForm } from '@/components/role-form';
import { useI18n } from '@/lib/i18n';
import { index, store } from '@/routes/roles';

export default function CreateRole({ permissions }: { permissions: string[] }) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('Create role')} />
            <main className="space-y-6 p-4 sm:p-6 lg:p-8">
                <header>
                    <h1 className="text-2xl font-semibold">
                        {t('Create role')}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {t(
                            'Create a custom role and choose its allowed permissions.',
                        )}
                    </p>
                </header>
                <RoleForm
                    action={store.url()}
                    method="post"
                    allPermissions={permissions}
                    submitLabel="Create role"
                />
            </main>
        </>
    );
}

CreateRole.layout = {
    breadcrumbs: [
        { title: 'Roles & Permissions', href: index() },
        { title: 'Create role', href: '#' },
    ],
};
