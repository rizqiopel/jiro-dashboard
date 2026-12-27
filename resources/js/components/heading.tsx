import { useI18n } from '@/lib/i18n';

export default function Heading({
    title,
    description,
    variant = 'default',
    as: Tag = 'h2',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
    as?: 'h1' | 'h2';
}) {
    const { label } = useI18n();
    return (
        <header className={variant === 'small' ? '' : 'mb-6 space-y-1'}>
            <Tag
                className={
                    variant === 'small'
                        ? 'mb-0.5 text-base font-medium'
                        : 'text-2xl font-semibold tracking-tight'
                }
            >
                {label(title)}
            </Tag>
            {description && (
                <p className="text-sm text-muted-foreground">
                    {label(description)}
                </p>
            )}
        </header>
    );
}
