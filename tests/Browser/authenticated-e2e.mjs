#!/usr/bin/env node
/**
 * Dependency-free authenticated end-to-end check exercising real HTTP, CSRF,
 * session cookies, Inertia responses, and database persistence against a
 * disposable server and SQLite database copy.
 *
 * Never point this script at a production host or real administrator account.
 *
 * Required environment variables:
 *   JIRO_E2E_EMAIL     Verified active Admin email in the disposable database
 *   JIRO_E2E_PASSWORD  Matching password for that disposable account
 *
 * Usage:
 *   node tests/Browser/authenticated-e2e.mjs http://127.0.0.1:8011
 */

const baseUrl = (
    process.argv[2] ??
    process.env.JIRO_BASE_URL ??
    'http://127.0.0.1:8011'
).replace(/\/+$/, '');

const email = process.env.JIRO_E2E_EMAIL;
const password = process.env.JIRO_E2E_PASSWORD;

if (!email || !password) {
    console.error(
        'Set JIRO_E2E_EMAIL and JIRO_E2E_PASSWORD for a disposable Admin account.',
    );
    process.exit(1);
}

const cookies = new Map();
let inertiaVersion = null;

function storeCookies(headers) {
    const list = headers.getSetCookie?.() ?? [];
    for (const raw of list) {
        const pair = raw.split(';', 1)[0];
        const idx = pair.indexOf('=');
        if (idx === -1) continue;
        const name = pair.slice(0, idx).trim();
        const value = pair.slice(idx + 1).trim();
        if (value === '') {
            cookies.delete(name);
        } else {
            cookies.set(name, value);
        }
    }
}

function cookieHeader() {
    return Array.from(cookies.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
}

function xsrfToken() {
    const raw = cookies.get('XSRF-TOKEN');
    return raw ? decodeURIComponent(raw) : null;
}

function parseHtmlInertiaPage(html) {
    const match = html.match(/data-page="([^"]+)"/);
    if (!match) return null;
    const decoded = match[1]
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&#039;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
    return JSON.parse(decoded);
}

async function request(
    path,
    { method = 'GET', body = null, inertia = true } = {},
) {
    const headers = {
        Accept: inertia
            ? 'text/html, application/xhtml+xml'
            : 'application/json',
        Cookie: cookieHeader(),
    };
    if (inertia) {
        headers['X-Inertia'] = 'true';
        if (inertiaVersion) {
            headers['X-Inertia-Version'] = inertiaVersion;
        }
    }
    if (method !== 'GET' && method !== 'HEAD') {
        const token = xsrfToken();
        if (token) {
            headers['X-XSRF-TOKEN'] = token;
        }
        headers['Content-Type'] = 'application/json';
    }

    const fetchOptions = {
        method,
        redirect: 'manual',
        headers,
    };
    if (method !== 'GET' && method !== 'HEAD' && body !== null) {
        fetchOptions.body = JSON.stringify(body);
    }

    const response = await fetch(`${baseUrl}${path}`, fetchOptions);
    storeCookies(response.headers);

    if (response.status === 409 && response.headers.get('x-inertia-location')) {
        return response;
    }

    return response;
}

async function getInertia(path, { followRedirects = true } = {}) {
    let current = path;
    for (let i = 0; i < 5; i++) {
        const res = await request(current, { method: 'GET', inertia: true });
        if (followRedirects && [301, 302, 303].includes(res.status)) {
            const loc = res.headers.get('location') ?? '';
            current = loc.startsWith('http')
                ? new URL(loc).pathname + new URL(loc).search
                : loc;
            continue;
        }
        const contentType = res.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
            const page = await res.json();
            if (page.version) inertiaVersion = page.version;
            return { res, page, path: current };
        }
        const text = await res.text();
        const page = parseHtmlInertiaPage(text);
        if (page?.version) inertiaVersion = page.version;
        return { res, page, path: current };
    }
    throw new Error(`Too many redirects for ${path}`);
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

let passed = 0;
async function step(name, fn) {
    try {
        await fn();
        passed++;
        console.log(`PASS ${name}`);
    } catch (error) {
        console.error(`FAIL ${name}`);
        console.error(`     - ${error.message}`);
        process.exitCode = 1;
        throw error;
    }
}

try {
    // 1. Seed session & XSRF cookie on login page.
    await step('guest loads /login and receives CSRF cookie', async () => {
        const res = await request('/login', { method: 'GET', inertia: false });
        assert(res.status === 200, `expected 200, got ${res.status}`);
        const html = await res.text();
        const match = html.match(
            /<script[^>]*data-page="app"[^>]*>([\s\S]*?)<\/script>/,
        );
        const page = match ? JSON.parse(match[1]) : parseHtmlInertiaPage(html);
        if (page?.version) inertiaVersion = page.version;
        assert(xsrfToken() !== null, 'missing XSRF-TOKEN cookie');
    });

    // 2. Authenticate as disposable Admin and check dynamic Dashboard.
    await step('admin logs in and sees live dashboard summaries', async () => {
        const res = await request('/login', {
            method: 'POST',
            body: { email, password },
        });
        assert(
            [302, 303].includes(res.status),
            `expected redirect, got ${res.status}`,
        );
        const { res: dashRes, page } = await getInertia('/dashboard');
        assert(dashRes.status === 200, `dashboard returned ${dashRes.status}`);
        assert(
            page?.component === 'dashboard',
            `unexpected component ${page?.component}`,
        );
        assert(page.props.projectSummary !== null, 'expected projectSummary');
        assert(page.props.userSummary !== null, 'expected userSummary');
        assert(
            Array.isArray(page.props.recentActivities),
            'expected recentActivities array',
        );
    });

    // 3. Project CRUD round-trip.
    const uniqueProjectName = `E2E Smoke ${Date.now()}`;
    let projectId = null;
    await step(
        'admin creates, searches, updates, and deletes a project',
        async () => {
            const createRes = await request('/projects', {
                method: 'POST',
                body: {
                    name: uniqueProjectName,
                    description: 'Disposable E2E record',
                    status: 'active',
                },
            });
            assert(
                [302, 303].includes(createRes.status),
                `create returned ${createRes.status}`,
            );
            const location = createRes.headers.get('location') ?? '';
            const idMatch = location.match(/\/projects\/(\d+)/);
            assert(idMatch, `missing project id in redirect ${location}`);
            projectId = Number(idMatch[1]);

            const { page: listPage } = await getInertia(
                `/projects?search=${encodeURIComponent(uniqueProjectName)}`,
            );
            assert(
                listPage.props.projects.total >= 1,
                'created project not returned by search',
            );

            const updateRes = await request(`/projects/${projectId}`, {
                method: 'PUT',
                body: {
                    name: `${uniqueProjectName} Updated`,
                    description: 'Updated',
                    status: 'archived',
                },
            });
            assert(
                [302, 303].includes(updateRes.status),
                `update returned ${updateRes.status}`,
            );

            const delRes = await request(`/projects/${projectId}`, {
                method: 'DELETE',
            });
            assert(
                [302, 303].includes(delRes.status),
                `delete returned ${delRes.status}`,
            );
        },
    );

    // 4. Custom role create & delete round-trip.
    const uniqueRoleName = `E2E Role ${Date.now()}`;
    await step('admin creates and deletes a custom role', async () => {
        const createRes = await request('/roles', {
            method: 'POST',
            body: {
                name: uniqueRoleName,
                permissions: ['dashboard.view', 'projects.view'],
            },
        });
        assert(
            [302, 303].includes(createRes.status),
            `role create returned ${createRes.status}`,
        );

        const { page: rolesPage } = await getInertia('/roles');
        const created = rolesPage.props.roles.find(
            (r) => r.name === uniqueRoleName,
        );
        assert(created, 'custom role not found in /roles');

        const delRes = await request(`/roles/${created.id}`, {
            method: 'DELETE',
        });
        assert(
            [302, 303].includes(delRes.status),
            `role delete returned ${delRes.status}`,
        );
    });

    // 5. Security settings require password confirmation and expose safe session/2FA props.
    await step(
        'security page enforces password confirm and exposes 2FA + sessions',
        async () => {
            const first = await request('/settings/security', {
                method: 'GET',
                inertia: true,
            });
            assert(
                [302, 303].includes(first.status) &&
                    (first.headers.get('location') ?? '').includes(
                        '/confirm-password',
                    ),
                `expected confirm-password redirect, got ${first.status}`,
            );

            const confirmRes = await request('/user/confirm-password', {
                method: 'POST',
                body: { password },
            });
            assert(
                [302, 303].includes(confirmRes.status),
                `confirm returned ${confirmRes.status}`,
            );

            const { res: secRes, page } =
                await getInertia('/settings/security');
            assert(secRes.status === 200, `security returned ${secRes.status}`);
            assert(
                page.props.canManageTwoFactor === true,
                'expected canManageTwoFactor',
            );
            assert(
                page.props.supportsSessionManagement === true,
                'expected supportsSessionManagement',
            );
            assert(
                Array.isArray(page.props.sessions) &&
                    page.props.sessions.length >= 1,
                'expected at least 1 active session',
            );
        },
    );

    // 6. Activity log records the E2E events.
    await step(
        'activity log records auth, project, and role events',
        async () => {
            const { page } = await getInertia('/activity-log');
            const events = page.props.activities.data.map((item) => item.event);
            assert(
                events.includes('role.deleted'),
                'missing role.deleted event',
            );
            assert(
                events.includes('project.deleted'),
                'missing project.deleted event',
            );
        },
    );

    // 7. Locale toggle works and logout revokes access.
    await step(
        'locale switches cleanly and logout blocks /dashboard',
        async () => {
            const enRes = await request('/preferences/locale', {
                method: 'POST',
                body: { locale: 'en' },
            });
            assert(
                [200, 302, 303].includes(enRes.status),
                `locale switch failed: ${enRes.status}`,
            );

            const logoutRes = await request('/logout', { method: 'POST' });
            assert(
                [302, 303].includes(logoutRes.status),
                `logout returned ${logoutRes.status}`,
            );

            const after = await request('/dashboard', {
                method: 'GET',
                inertia: true,
            });
            assert(
                [302, 303].includes(after.status) &&
                    (after.headers.get('location') ?? '').includes('/login'),
                `expected guest redirect after logout, got ${after.status}`,
            );
        },
    );

    console.log(`\nAll ${passed} authenticated E2E checks passed.`);
} catch {
    console.error('\nAuthenticated E2E run failed.');
    process.exitCode = 1;
}
