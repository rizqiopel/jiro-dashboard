import { Monitor, Moon, Palette, RotateCcw, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { useCustomTheme, type CustomTheme } from '@/hooks/use-custom-theme';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const appearanceOptions: { value: Appearance; icon: typeof Sun }[] = [
    { value: 'light', icon: Sun },
    { value: 'dark', icon: Moon },
    { value: 'system', icon: Monitor },
];

const accentOptions: { value: CustomTheme['accent']; swatch: string }[] = [
    { value: 'teal', swatch: 'oklch(0.46 0.09 185)' },
    { value: 'blue', swatch: 'oklch(0.46 0.16 255)' },
    { value: 'violet', swatch: 'oklch(0.46 0.18 300)' },
    { value: 'orange', swatch: 'oklch(0.46 0.13 50)' },
    { value: 'slate', swatch: 'oklch(0.38 0.025 250)' },
];

const radiusOptions: { value: CustomTheme['radius']; preview: string }[] = [
    { value: 'square', preview: 'rounded-[2px]' },
    { value: 'rounded', preview: 'rounded-[6px]' },
    { value: 'soft', preview: 'rounded-[10px]' },
];

export function ThemeCustomizer() {
    const { t, label } = useI18n();
    const { theme, update, reset } = useCustomTheme();
    const { appearance, updateAppearance, resetAppearance } = useAppearance();

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('Customize theme')}
                >
                    <Palette className="size-4" />
                </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{t('Customize theme')}</SheetTitle>
                    <SheetDescription>
                        {t(
                            'Preview changes instantly. Preferences are saved in this browser.',
                        )}
                    </SheetDescription>
                </SheetHeader>
                <div className="space-y-6 p-4">
                    <fieldset className="space-y-2.5">
                        <legend className="text-sm font-medium">
                            {t('Theme')}
                        </legend>
                        <div className="grid grid-cols-3 gap-2">
                            {appearanceOptions.map(({ value, icon: Icon }) => {
                                const selected = appearance === value;

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => updateAppearance(value)}
                                        className={cn(
                                            'flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors',
                                            selected
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {label(
                                                value[0].toUpperCase() +
                                                    value.slice(1),
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <fieldset className="space-y-2.5">
                        <legend className="text-sm font-medium">
                            {t('Accent color')}
                        </legend>
                        <div className="grid grid-cols-5 gap-2">
                            {accentOptions.map(({ value, swatch }) => {
                                const selected = theme.accent === value;
                                const text = label(
                                    value[0].toUpperCase() + value.slice(1),
                                );

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={selected}
                                        aria-label={text}
                                        title={text}
                                        onClick={() =>
                                            update({ ...theme, accent: value })
                                        }
                                        className={cn(
                                            'flex flex-col items-center gap-1.5 rounded-lg border p-2 text-[11px] font-medium transition-colors',
                                            selected
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-5 rounded-full ring-offset-2 ring-offset-background',
                                                selected &&
                                                    'ring-2 ring-primary',
                                            )}
                                            style={{ backgroundColor: swatch }}
                                        />
                                        <span className="truncate">{text}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <fieldset className="space-y-2.5">
                        <legend className="text-sm font-medium">
                            {t('Sidebar color')}
                        </legend>
                        <div className="grid grid-cols-2 gap-2">
                            {(['dark', 'light'] as const).map((value) => {
                                const selected = theme.sidebar === value;

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() =>
                                            update({ ...theme, sidebar: value })
                                        }
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-lg border p-2.5 text-sm font-medium transition-colors',
                                            selected
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'h-5 w-3 shrink-0 rounded-sm border',
                                                value === 'dark'
                                                    ? 'border-slate-700 bg-slate-900'
                                                    : 'border-slate-300 bg-slate-50',
                                            )}
                                        />
                                        {t(value === 'dark' ? 'Dark' : 'Light')}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <fieldset className="space-y-2.5">
                        <legend className="text-sm font-medium">
                            {t('Corner radius')}
                        </legend>
                        <div className="grid grid-cols-3 gap-2">
                            {radiusOptions.map(({ value, preview }) => {
                                const selected = theme.radius === value;

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() =>
                                            update({ ...theme, radius: value })
                                        }
                                        className={cn(
                                            'flex flex-col items-center gap-2 rounded-lg border p-2.5 text-xs font-medium transition-colors',
                                            selected
                                                ? 'border-primary bg-primary/10 text-foreground'
                                                : 'border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-5 border-2 border-current',
                                                preview,
                                            )}
                                        />
                                        <span>
                                            {label(
                                                value[0].toUpperCase() +
                                                    value.slice(1),
                                            )}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                            reset();
                            resetAppearance();
                        }}
                    >
                        <RotateCcw className="size-4" />
                        {t('Reset to default')}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
