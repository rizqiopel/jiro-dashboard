# Jiro Dashboard — Design and rebranding

## Original baseline

Shell expansion: brand and header align at 64px; breadcrumbs are below the sticky header. Desktop uses a round edge toggle; mobile uses the header drawer toggle (with a vertically centered close button inside the sheet). An accessible skip link (`Skip to main content`) jumps past chrome to `#main-content`. Navigation groups remember expansion per browser and remain reachable in icon-only mode. Ctrl/Cmd+K opens grouped header search (`Pages` and `Documentation`) with keyboard Arrow/Enter navigation and OS-aware shortcut hints.

The palette header button opens Customize with visual selectors: Light/Dark/System cards, teal/blue/violet/orange/slate color swatches, Light/Dark sidebar previews, Square/Rounded/Soft radius previews, and reset. `resources/views/app.blade.php` initializes `dark` plus `data-accent`, `data-sidebar-theme`, and `data-radius` before React hydration to prevent theme flash. `hooks/use-custom-theme.ts` validates stored values, tolerates blocked/corrupt storage, syncs cross-tab changes, and applies root data attributes; CSS keeps each color/mode variant in semantic tokens, deriving `--sidebar-accent` dynamically from `--primary` via `color-mix(in oklch, ...)`. Application Settings persists workspace default values (`system`, `teal`, dark sidebar, `rounded` out of the box), browser choices override those defaults locally, and Reset reverts to the active application defaults. No horizontal layout, density, RTL, or chart customization is claimed.

Clean left sidebar, dark or light navigation surface, semantic primary actions, Instrument Sans, rounded bordered cards, restrained typography. Welcome (`/`) presents the workspace foundation and real shipped modules without invented stats; auth routes (`auth/*`) use `AuthSplitLayout` (brand panel + form card on desktop, single card on mobile). `resources/js/app.tsx` selects `AuthLayout` (`AuthSplitLayout`) for `auth/*`, `AppLayout` + `SettingsLayout` (horizontal tabs) for `settings/*`, no shell for `welcome`/`error`, and `AppLayout` for other pages. Page `layout` properties supply breadcrumbs.

## Brand a new copy

1. Set `APP_NAME` and `VITE_APP_NAME` in its `.env`. Change `JIRO_TAGLINE`; optionally set `JIRO_LOGO_PATH` to an asset under `public/`.
2. Replace `public/jiro-icon.svg` and review `resources/js/components/app-logo*.tsx` / `resources/views/app.blade.php` for fallback branding/favicon. Do not copy another product's proprietary artwork.
3. Update titles/copy in `resources/js/lib/i18n.ts` and page components; backend strings live under `lang/`.
4. Rebuild with `npm run build`; refresh configuration cache on deployed releases. Runtime brand changes alone do not change bundled `VITE_APP_NAME`.

An empty logo override normalizes to null and uses the original fallback. Verify both languages, auth/error pages, desktop/mobile, and light/dark after rebranding.

## Tokens and component conventions

`resources/css/app.css` defines `:root` and `.dark` OKLCH tokens and Tailwind mappings, including semantic status and contrast-safe helper tokens (`--destructive-text`, `--destructive-subtle`, `--destructive-border`, `--success`, `--success-subtle`, `--success-text`, `--sidebar-muted-foreground`), separate `--input` vs `--border` contrast, base-layer `cursor: pointer`/`not-allowed` affordances, and a `prefers-reduced-motion: reduce` safeguard. Edit both palettes together: background/foreground, card/popover, primary/accent/muted, destructive/success, border/input/ring, and sidebar tokens (including `.dark[data-sidebar-theme='light']`). Use semantic classes (`bg-card`, `text-muted-foreground`, `text-destructive-text`, `text-success-text`, `border-input`) instead of page-specific hardcoded colors. Chart tokens inherited from the starter do not imply a chart module exists.

Reuse `resources/js/components/ui/` primitives alongside the shared starter patterns: `PageHeader`, `EmptyState`, `NativeSelect`, and `DataTable`. Project, User, and Role pages demonstrate bounded forms, heading hierarchy (one visible `<h1>` per page), labeled inputs/error descriptions, busy buttons, toasts, `aria-sort` table headings with `ArrowUpDown` indicators, actionable empty states, and modal destructive confirmation. `Notifications` uses a responsive inbox list rather than a wide table. `DataTable` keeps horizontal scrolling inside its container on narrow screens and uses generic `data-row-id` attributes. Theme initialization and persistence belong in `hooks/use-appearance.tsx` and `hooks/use-custom-theme.ts`, not separate page scripts.

Navigation is centralized in `lib/navigation.ts`; names are translated through `useI18n`. Header preferences use `components/preferences-controls.tsx` (the authenticated header hides its duplicate theme dropdown in favor of `ThemeCustomizer`). Supported locales are allowlisted in `config/jiro.php`. Notification bodies and some framework strings still fall back to English. Token contrast ratios were checked mathematically against WCAG 2.x AA, and live browser multi-viewport visual/keyboard QA remains recommended after UI changes.
