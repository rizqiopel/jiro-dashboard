# Jiro Dashboard — Project overview

Original reusable dashboard foundation. Installed baseline: Laravel 13, PHP 8.3, Inertia 3, React 19, TypeScript, Tailwind 4, Fortify, and Spatie Permission. Setup and verification guidance is included in this repository.

## Implemented scope

Starter baseline `v1.0.0`: modern welcome landing page (`/`); split-screen auth layout (`AuthSplitLayout`) with closed registration, email/password authentication, reset/verification, TOTP two-factor authentication with recovery codes, and active browser session management (database driver); horizontal-tab account settings (profile/security/appearance); Admin/Editor/Viewer permissions plus custom role/permission management UI (`/roles`); responsive sidebar shell with grouped `Ctrl/Cmd+K` search, skip link, and visual theme customizer (with anti-FOUC bootstrap); light/dark/system appearance and Indonesian/English (`id`/`en`) preferences; contrast-checked OKLCH semantic tokens and reusable UI patterns (`PageHeader`, `EmptyState`, `NativeSelect`, `DataTable`); error pages; permission-aware Overview dashboard with live workspace summaries; shared-workspace Project CRUD with server-side table queries; user management (create/edit/deactivate/reset-password link); read-only activity log (including auth/security lifecycle events with human-readable labels); responsive per-user database notifications inbox; application settings (branding, support contacts, theme/locale defaults with revision locking); Help & Support; and Documentation. No tenancy, charts, soft deletion, user deletion UI, or production demo accounts.

## Directory map and request flow

| Path | Responsibility |
| --- | --- |
| `routes/web.php`, `routes/settings.php` | Web routes and middleware boundaries |
| `app/Http/Controllers/`, `app/Http/Requests/` | Responses, validation, authorization |
| `app/Actions/`, `app/Notifications/` | User/settings/activity workflows and database notifications |
| `app/Models/`, `app/Policies/` | Persistence and resource permissions |
| `app/Http/Middleware/` | Active-user guard, locale/appearance, safe shared Inertia props |
| `app/Console/Commands/` | Interactive administrator provisioning |
| `config/jiro.php`, `database/seeders/` | Branding, locales, baseline roles/permissions |
| `resources/js/pages/`, `layouts/`, `components/` | Typed page UI, shell, reusable primitives |
| `resources/js/lib/`, `hooks/`, `types/` | Navigation/translations, theme/flash logic, contracts |
| `resources/css/app.css`, `public/jiro-icon.svg` | Semantic styling and original brand icon |
| `lang/`, `tests/Feature/`, `tests/Browser/` | Backend translations, isolated regression tests, guest & authenticated HTTP/Inertia E2E smoke checks |

Browser → Laravel auth/verification → validated query/request and policy → Eloquent → Inertia response → React page. UI action visibility is not authorization. Routes use Wayfinder-generated functions in ignored `resources/js/routes/`; build generates these files. Do not edit generated route/action files.

SQLite is the verified local database. Application Settings persist default branding, support info, locale, and theme values in `workspace_settings`. Browser theme choices override defaults via local storage/cookie; locale uses an encrypted cookie/session, not an account setting. SSR is disabled by default; the shipped build does not require a Node SSR runtime. Auth notifications use log mail locally; workspace activity notifications use the synchronous database channel. Tests use isolated SQLite and skip Vite rendering; browser/build checks verify assets separately.

## Reuse and release boundaries

Start a new application from source and lockfiles, never from this workspace's secrets/database. Follow `SETUP.md`, `DESIGN_SYSTEM.md`, and `ADDING_MODULES.md`. Production guidance is in `DEPLOYMENT.md`; no real hosting deployment is claimed. Vitest frontend unit tests (`npm run test:unit`) and dependency-free HTTP/Inertia guest and authenticated E2E smoke checks (`tests/Browser/*.mjs`) run in CI. Real browser DOM/visual E2E automation (e.g. Playwright) and non-SQLite database verification remain deferred.
