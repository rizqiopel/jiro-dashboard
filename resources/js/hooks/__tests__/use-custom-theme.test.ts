import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react', () => ({
    useSyncExternalStore: <T>(
        _subscribe: (cb: () => void) => () => void,
        getSnapshot: () => T,
    ) => getSnapshot(),
}));

function createMemoryStorage() {
    const store = new Map<string, string>();

    return {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
            store.set(key, value);
        },
        removeItem: (key: string) => {
            store.delete(key);
        },
    };
}

describe('use-custom-theme', () => {
    const dataset: Record<string, string> = {};
    let storage: ReturnType<typeof createMemoryStorage>;

    beforeEach(() => {
        vi.resetModules();
        for (const key of Object.keys(dataset)) {
            delete dataset[key];
        }
        storage = createMemoryStorage();
        vi.stubGlobal('window', {
            jiroDefaults: {
                accent: 'blue',
                sidebar: 'light',
                radius: 'soft',
            },
            addEventListener: vi.fn(),
        });
        vi.stubGlobal('document', {
            documentElement: { dataset },
        });
        vi.stubGlobal('localStorage', storage);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('adopts window.jiroDefaults when localStorage has no overrides', async () => {
        const mod = await import('@/hooks/use-custom-theme');
        mod.initializeCustomTheme();

        expect(dataset.accent).toBe('blue');
        expect(dataset.sidebarTheme).toBe('light');
        expect(dataset.radius).toBe('soft');
    });

    it('falls back to defaults on corrupt or invalid localStorage values', async () => {
        storage.setItem('jiro.custom-theme', '{not-json');
        const mod = await import('@/hooks/use-custom-theme');
        mod.initializeCustomTheme();

        expect(dataset.accent).toBe('blue');
        expect(dataset.sidebarTheme).toBe('light');
        expect(dataset.radius).toBe('soft');

        storage.setItem(
            'jiro.custom-theme',
            JSON.stringify({
                accent: 'neon',
                sidebar: 'purple',
                radius: 'huge',
            }),
        );
        mod.initializeCustomTheme();

        expect(dataset.accent).toBe('blue');
        expect(dataset.sidebarTheme).toBe('light');
        expect(dataset.radius).toBe('soft');
    });

    it('keeps explicit browser overrides and reverts to defaults on reset', async () => {
        storage.setItem(
            'jiro.custom-theme',
            JSON.stringify({
                accent: 'violet',
                sidebar: 'dark',
                radius: 'square',
            }),
        );
        const mod = await import('@/hooks/use-custom-theme');
        mod.initializeCustomTheme();

        expect(dataset.accent).toBe('violet');
        expect(dataset.sidebarTheme).toBe('dark');
        expect(dataset.radius).toBe('square');

        // Updating application defaults should not overwrite an explicit user choice.
        mod.setCustomThemeDefaults({
            accent: 'orange',
            sidebar: 'light',
            radius: 'rounded',
        });
        expect(dataset.accent).toBe('violet');

        const api = mod.useCustomTheme();
        api.reset();
        expect(storage.getItem('jiro.custom-theme')).toBeNull();
        expect(dataset.accent).toBe('orange');
        expect(dataset.sidebarTheme).toBe('light');
        expect(dataset.radius).toBe('rounded');
    });
});
