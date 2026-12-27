import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { ProjectForm } from '@/components/project-form';
import { useI18n } from '@/lib/i18n';
import { create, index } from '@/routes/projects';

export default function CreateProject() {
    const { t } = useI18n();
    return (
        <>
            <Head title={t('Create project')} />
            <main id="main-content" className="space-y-6 p-4 sm:p-6 lg:p-8">
                <PageHeader
                    title={t('Create project')}
                    description={t('Add a project to your shared workspace.')}
                />
                <ProjectForm />
            </main>
        </>
    );
}

CreateProject.layout = {
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: 'Create project', href: create() },
    ],
};
