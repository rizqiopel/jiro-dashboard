import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { RoleForm } from '@/components/role-form';
import { useI18n } from '@/lib/i18n';
import { index, store } from '@/routes/roles';

export default function CreateRole({ permissions }: { permissions: string[] }) {
    const { t } = useI18n();

    return (
        <>
            <Head title={t('Create role')} />
            <main id="main-content" className="space-y-6 p-4 sm:p-6 lg:p-8">
                <PageHeader
                    title={t('Create role')}
                    description={t(
                        'Create a custom role and choose its allowed permissions.',
                    )}
                />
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
