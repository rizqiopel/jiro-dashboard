# Jiro Dashboard

**Version:** `v1.0.0`

Reusable Laravel + Inertia.js + React dashboard starter, built as an original and extensible application foundation.

**Included:** Modern welcome landing page (`/`) and split-screen auth layout (`/login` and related auth flows), authentication and access controls (closed registration, email verification, Fortify TOTP 2FA with recovery codes, and database active-session management), live permission-aware Overview dashboard, responsive sidebar shell with grouped `Ctrl/Cmd+K` search and visual theme customizer (swatches, light/dark/system, independent sidebar theme, corner radius, and anti-FOUC bootstrap), Indonesian/English (`id`/`en`) localization, contrast-checked OKLCH semantic tokens with skip-link navigation, reusable UI patterns (`PageHeader`, `EmptyState`, `NativeSelect`, `DataTable`), horizontal-tab account settings, Project CRUD, user management, custom Role & Permission management (`/roles`), activity log (including auth/security lifecycle events with human-readable labels), responsive notifications inbox, application settings, Help, Documentation, Vitest unit tests, and dependency-free HTTP/Inertia guest & authenticated E2E smoke checks.

Hosting deployment, a maintained browser DOM/visual E2E suite in CI (e.g. Playwright), and non-SQLite database verification are not claimed.

## Fresh copy or clone

Copy source and lockfiles (or clone this repository), not secrets, local databases, dependencies, or generated assets. In a fresh development environment, run:

```powershell
composer setup --no-interaction
```

It installs locked dependencies, creates absent `.env` and SQLite files, generates an application key only if empty, migrates and seeds baseline roles, installs npm dependencies (`npm ci`), and builds frontend assets. No account is created. This is not a production deployment command; see [setup](docs/SETUP.md).

## Local startup

Once setup is complete, start the local server:

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

Open `http://127.0.0.1:8000/` for the landing page or `http://127.0.0.1:8000/login` to sign in. For frontend development with hot reload, run `npm run dev` in a second terminal.

Public registration is disabled and no demo account is seeded. Create your own administrator from an interactive terminal:

```powershell
php artisan jiro:create-admin
```

The command asks for name, email, and a hidden password with confirmation. Verify the email after login using local log mail, or pass `--verified` only after independently confirming ownership. See [authentication and authorization](docs/AUTHORIZATION.md) for requirements and role permissions.

## Verification

Run the full local CI suite (formatting/lint, TypeScript, Vitest, Pint, PHPStan, and PHPUnit):

```powershell
composer ci:check
```

For dependency-free HTTP/Inertia guest and authenticated smoke checks against an isolated SQLite copy, see [tests/Browser/README.md](tests/Browser/README.md).

## Documentation

- [Installation and local configuration](docs/SETUP.md)
- [Architecture and scope](docs/PROJECT_OVERVIEW.md)
- [Design tokens and rebranding](docs/DESIGN_SYSTEM.md)
- [Adding/removing modules](docs/ADDING_MODULES.md)
- [Production deployment guidance](docs/DEPLOYMENT.md)
- [Admin provisioning and authorization](docs/AUTHORIZATION.md)
