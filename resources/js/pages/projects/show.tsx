import { Head, Link } from '@inertiajs/react';
import { DeleteProject } from '@/components/delete-project';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';
import { edit, index } from '@/routes/projects';
import type { Project } from '@/types/project';

export default function ShowProject({
    project,
    can,
}: {
    project: Project;
    can: { update: boolean; delete: boolean };
}) {
    const { t, locale } = useI18n();
    return (
        <>
            <Head title={project.name} />
            <main id="main-content" className="space-y-6 p-4 sm:p-6 lg:p-8">
                <PageHeader
                    eyebrow={t('Project details')}
                    title={<span className="break-words">{project.name}</span>}
                    actions={
                        <>
                            {can.update && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={edit(project.id)}>
                                        {t('Edit')}
                                    </Link>
                                </Button>
                            )}
                            {can.delete && <DeleteProject project={project} />}
                        </>
                    }
                />
                <dl className="max-w-3xl space-y-6 rounded-xl border bg-card p-6">
                    <div>
                        <dt className="text-sm text-muted-foreground">
                            {t('Status')}
                        </dt>
                        <dd className="mt-2">
                            <Badge
                                variant={
                                    project.status === 'active'
                                        ? 'success'
                                        : 'secondary'
                                }
                            >
                                {t(
                                    project.status === 'active'
                                        ? 'Active'
                                        : 'Archived',
                                )}
                            </Badge>
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">
                            {t('Description')}
                        </dt>
                        <dd className="mt-2 break-words whitespace-pre-wrap">
                            {project.description ||
                                t('No description provided.')}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">
                            {t('Created')}
                        </dt>
                        <dd className="mt-2">
                            {new Date(project.created_at).toLocaleDateString(
                                locale,
                            )}
                        </dd>
                    </div>
                </dl>
                <Button variant="outline" asChild>
                    <Link href={index()}>{t('Back to projects')}</Link>
                </Button>
            </main>
        </>
    );
}

ShowProject.layout = {
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: 'Project details', href: '#' },
    ],
};
