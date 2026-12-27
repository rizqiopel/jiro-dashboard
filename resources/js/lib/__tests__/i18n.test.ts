import { describe, expect, it } from 'vitest';
import { translateLabel } from '@/lib/i18n';

describe('translateLabel', () => {
    it('translates known keys to Indonesian', () => {
        expect(translateLabel('Overview', 'id')).toBe('Ringkasan');
        expect(translateLabel('Roles & Permissions', 'id')).toBe(
            'Role & Permission',
        );
        expect(translateLabel('Browser sessions', 'id')).toBe('Sesi browser');
    });

    it('returns original text for English locale', () => {
        expect(translateLabel('Overview', 'en')).toBe('Overview');
        expect(translateLabel('Browser sessions', 'en')).toBe(
            'Browser sessions',
        );
    });

    it('passes through unknown keys unchanged', () => {
        expect(translateLabel('Custom module title', 'id')).toBe(
            'Custom module title',
        );
    });

    it('ignores prototype property names safely', () => {
        expect(translateLabel('toString', 'id')).toBe('toString');
        expect(translateLabel('constructor', 'id')).toBe('constructor');
    });
});
