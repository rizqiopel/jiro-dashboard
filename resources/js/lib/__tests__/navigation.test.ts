import { describe, expect, it } from 'vitest';
import { visibleNavigation } from '@/lib/navigation';

describe('visibleNavigation', () => {
    const entries = [
        { title: 'Profile', href: '/settings/profile' },
        { title: 'Appearance', href: '/settings/appearance', verified: true },
        {
            title: 'Projects',
            href: '/projects',
            permission: 'projects.view',
            verified: true,
        },
        {
            title: 'Roles',
            href: '/roles',
            permission: 'roles.view',
            verified: true,
        },
    ];

    it('hides verified-only and permission-gated items for unverified users', () => {
        const result = visibleNavigation(entries, ['projects.view'], false);
        expect(result.map((item) => item.title)).toEqual(['Profile']);
    });

    it('shows only entries matching granted permissions for verified users', () => {
        const result = visibleNavigation(entries, ['projects.view'], true);
        expect(result.map((item) => item.title)).toEqual([
            'Profile',
            'Appearance',
            'Projects',
        ]);
    });

    it('shows all entries when all required permissions are present', () => {
        const result = visibleNavigation(
            entries,
            ['projects.view', 'roles.view'],
            true,
        );
        expect(result.map((item) => item.title)).toEqual([
            'Profile',
            'Appearance',
            'Projects',
            'Roles',
        ]);
    });
});
