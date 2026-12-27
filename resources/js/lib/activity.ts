import type { TranslationKey } from '@/lib/i18n';

export const activityEventLabels: Record<string, TranslationKey> = {
    'auth.login': 'Signed in',
    'auth.logout': 'Signed out',
    'auth.two-factor-enabled': 'Two-factor enabled',
    'auth.two-factor-confirmed': 'Two-factor confirmed',
    'auth.two-factor-disabled': 'Two-factor disabled',
    'project.created': 'Project created',
    'project.updated': 'Project updated',
    'project.deleted': 'Project deleted',
    'user.created': 'User created',
    'user.updated': 'User updated',
    'user.password-link-sent': 'Password reset link sent',
    'profile.updated': 'Profile updated',
    'profile.password-updated': 'Password updated',
    'profile.deleted': 'Profile deleted',
    'sessions.other-revoked': 'Other sessions revoked',
    'role.created': 'Role created',
    'role.updated': 'Role updated',
    'role.deleted': 'Role deleted',
    'settings.updated': 'Application settings updated',
};

export function getActivityEventLabel(
    event: string,
    t: (key: TranslationKey) => string,
): string {
    return Object.hasOwn(activityEventLabels, event)
        ? t(activityEventLabels[event])
        : event;
}
