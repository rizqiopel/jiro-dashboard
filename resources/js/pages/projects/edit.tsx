import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { ProjectForm } from '@/components/project-form';
import { useI18n } from '@/lib/i18n';
import { index } from '@/routes/projects';
import type { Project } from '@/types/project';

export default function EditProject({ project }: { project: Project }) {
    const { t } = useI18n();
    return (
        <>
            <Head title={t('Edit project')} />
            <main id="main-content" className="space-y-6 p-4 sm:p-6 lg:p-8">
                <PageHeader
                    title={t('Edit project')}
                    description={
                        <span className="break-words">{project.name}</span>
                    }
                />
                <ProjectForm project={project} />
            </main>
        </>
    );
}

EditProject.layout = {
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: 'Edit project', href: '#' },
    ],
};
