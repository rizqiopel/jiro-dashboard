import { Link, useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/lib/i18n';
import { index } from '@/routes/roles';

type RoleFormProps = {
    action: string;
    method: 'post' | 'put';
    initialName?: string;
    initialPermissions?: string[];
    allPermissions: string[];
    lockedPermissions?: string[];
    isBaseline?: boolean;
    submitLabel: 'Create role' | 'Save changes';
};

function groupPermissions(permissions: string[]): [string, string[]][] {
    const groups = new Map<string, string[]>();
    for (const permission of permissions) {
        const [group] = permission.split('.');
        const key = group || 'other';
        groups.set(key, [...(groups.get(key) ?? []), permission]);
    }

    return Array.from(groups.entries());
}

export function RoleForm({
    action,
    method,
    initialName = '',
    initialPermissions = [],
    allPermissions,
    lockedPermissions = [],
    isBaseline = false,
    submitLabel,
}: RoleFormProps) {
    const { t } = useI18n();
    const form = useForm({
        name: initialName,
        permissions: initialPermissions,
    });
    const grouped = groupPermissions(allPermissions);

    const togglePermission = (permission: string, checked: boolean) => {
        if (lockedPermissions.includes(permission)) {
            return;
        }
        form.setData(
            'permissions',
            checked
                ? Array.from(new Set([...form.data.permissions, permission]))
                : form.data.permissions.filter((item) => item !== permission),
        );
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (method === 'post') {
            form.post(action);
        } else {
            form.put(action);
        }
    };

    return (
        <form onSubmit={submit} className="max-w-3xl space-y-6">
            <div className="grid max-w-md gap-2">
                <Label htmlFor="role-name">{t('Role name')}</Label>
                <Input
                    id="role-name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={60}
                    readOnly={isBaseline}
                    aria-readonly={isBaseline}
                    value={form.data.name}
                    onChange={(event) =>
                        form.setData('name', event.target.value)
                    }
                    placeholder={t('Role name')}
                    className={isBaseline ? 'bg-muted/60' : undefined}
                />
                {isBaseline && (
                    <p className="text-xs text-muted-foreground">
                        {t('Baseline roles cannot be renamed.')}
                    </p>
                )}
                <InputError message={form.errors.name} />
            </div>

            <fieldset className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <legend className="text-sm font-medium">
                        {t('Permissions')}
                    </legend>
                    <span className="text-xs text-muted-foreground">
                        {form.data.permissions.length} / {allPermissions.length}
                    </span>
                </div>

                {lockedPermissions.length > 0 && (
                    <p className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                        <Lock className="size-3.5 shrink-0" />
                        {t('The Admin role must keep core access permissions.')}
                    </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    {grouped.map(([group, items]) => (
                        <div
                            key={group}
                            className="space-y-3 rounded-xl border bg-card p-4"
                        >
                            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                {group}
                            </p>
                            <div className="space-y-2.5">
                                {items.map((permission) => {
                                    const locked =
                                        lockedPermissions.includes(permission);
                                    const checked =
                                        form.data.permissions.includes(
                                            permission,
                                        );
                                    const checkboxId = `perm-${permission}`;

                                    return (
                                        <div
                                            key={permission}
                                            className="flex items-center gap-2.5"
                                        >
                                            <Checkbox
                                                id={checkboxId}
                                                checked={checked}
                                                disabled={locked}
                                                onCheckedChange={(value) =>
                                                    togglePermission(
                                                        permission,
                                                        value === true,
                                                    )
                                                }
                                            />
                                            <Label
                                                htmlFor={checkboxId}
                                                className="flex flex-1 cursor-pointer items-center gap-2 font-mono text-xs font-normal"
                                            >
                                                <span>{permission}</span>
                                                {locked && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="font-sans text-[10px]"
                                                    >
                                                        {t('Required')}
                                                    </Badge>
                                                )}
                                            </Label>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
                <InputError message={form.errors.permissions} />
            </fieldset>

            <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner />}
                    {t(submitLabel)}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={index()}>{t('Cancel')}</Link>
                </Button>
            </div>
        </form>
    );
}
