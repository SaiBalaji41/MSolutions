import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import enquiryHandler from '../../../api/enquiry';
import loginHandler from '../../../api/admin/login';
import logoutHandler from '../../../api/admin/logout';
import sessionHandler from '../../../api/admin/session';
import productsHandler from '../../../api/admin/products';
import categoriesHandler from '../../../api/admin/categories';
import quotationsHandler from '../../../api/admin/quotations';
import contentHandler from '../../../api/admin/content';
import enquiriesHandler from '../../../api/admin/enquiries';
import mediaHandler from '../../../api/admin/media';
import healthHandler from '../../../api/health';
import { SESSION_COOKIE_NAME, signSessionToken } from '../../../api/_lib/auth';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let jsonBody: Record<string, unknown> | undefined;
  let textBody: string | undefined;

  return {
    res: {
      setHeader(name: string, value: string) {
        headers[name.toLowerCase()] = value;
      },
      status(code: number) {
        statusCode = code;
        return {
          json(body: Record<string, unknown>) {
            jsonBody = body;
          },
          send(body: string) {
            textBody = body;
          },
        };
      },
    },
    getStatus: () => statusCode,
    getJson: () => jsonBody,
    getText: () => textBody,
    getHeader: (name: string) => headers[name.toLowerCase()],
  };
}

const TEST_SECRET = 'qa-test-secret-minimum-24-characters-long';

describe('API integration & RBAC enforcement', () => {
  const prevEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.SESSION_SECRET;
    delete process.env.WEBHOOK_URL;
    delete process.env.RESEND_API_KEY;
    delete process.env.ENQUIRY_TO_EMAIL;
    delete process.env.RESEND_FROM_EMAIL;
    delete process.env.STORAGE_BUCKET;
  });

  afterEach(() => {
    process.env = { ...prevEnv };
  });

  it('enquiry API enforces method, CSRF, validation, honeypot, and honest 503 when unconfigured', async () => {
    // 405 Method Not Allowed
    let m = createMockRes();
    await enquiryHandler({ method: 'GET', headers: {} }, m.res);
    expect(m.getStatus()).toBe(405);

    // 403 Cross-Origin CSRF block
    m = createMockRes();
    await enquiryHandler(
      { method: 'POST', headers: { origin: 'https://evil.example', host: 'msolutions.energy' }, body: {} },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    // 400 Malformed JSON
    m = createMockRes();
    await enquiryHandler({ method: 'POST', headers: {}, body: '{bad' }, m.res);
    expect(m.getStatus()).toBe(400);

    // 200 Silent Honeypot trap
    m = createMockRes();
    await enquiryHandler(
      { method: 'POST', headers: {}, body: { website: 'http://spam.example' } },
      m.res
    );
    expect(m.getStatus()).toBe(200);

    // 400 Missing Consent
    m = createMockRes();
    await enquiryHandler(
      {
        method: 'POST',
        headers: {},
        body: { name: 'Test QA', phone: '+91 9876543210', city: 'City', consent: false },
      },
      m.res
    );
    expect(m.getStatus()).toBe(400);

    // 503 Honest unconfigured backend (never fakes delivery)
    m = createMockRes();
    await enquiryHandler(
      {
        method: 'POST',
        headers: {},
        body: { name: 'Test QA', phone: '+91 9876543210', city: 'City', consent: true },
      },
      m.res
    );
    expect(m.getStatus()).toBe(503);
    expect(m.getJson()?.code).toBe('BACKEND_NOT_CONFIGURED');
  });

  it('login API rejects GET, CSRF, and returns 503 when DB/secret missing', async () => {
    let m = createMockRes();
    await loginHandler({ method: 'GET', headers: {} }, m.res);
    expect(m.getStatus()).toBe(405);

    m = createMockRes();
    await loginHandler(
      { method: 'POST', headers: { origin: 'https://evil.example', host: 'msolutions.energy' }, body: {} },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    m = createMockRes();
    await loginHandler(
      { method: 'POST', headers: {}, body: { email: 'admin@test.com', password: 'password1234' } },
      m.res
    );
    expect(m.getStatus()).toBe(503);
    expect(m.getJson()?.code).toBe('BACKEND_NOT_CONFIGURED');
  });

  it('logout API clears HttpOnly cookie with Max-Age=0', async () => {
    const m = createMockRes();
    await logoutHandler({ method: 'POST', headers: {} }, m.res);
    expect(m.getStatus()).toBe(200);
    expect(m.getHeader('set-cookie')).toContain('Max-Age=0');
    expect(m.getHeader('set-cookie')).toContain('HttpOnly');
  });

  it('session & admin APIs enforce authentication (401) and RBAC (403)', async () => {
    process.env.DATABASE_URL = 'postgresql://fake:fake@localhost:5432/test';
    process.env.SESSION_SECRET = TEST_SECRET;

    // Missing cookie -> 401
    let m = createMockRes();
    await sessionHandler({ method: 'GET', headers: {} }, m.res);
    expect(m.getStatus()).toBe(401);

    // Tampered cookie -> 401
    m = createMockRes();
    await sessionHandler(
      { method: 'GET', headers: { cookie: `${SESSION_COOKIE_NAME}=invalid.token` } },
      m.res
    );
    expect(m.getStatus()).toBe(401);

    // Valid SUPER_ADMIN session -> 200
    const superToken = signSessionToken(
      {
        sub: 'u-super',
        email: 'super@test.com',
        name: 'Super',
        role: 'SUPER_ADMIN',
        exp: Math.floor(Date.now() / 1000) + 600,
      },
      TEST_SECRET
    );
    m = createMockRes();
    await sessionHandler(
      { method: 'GET', headers: { cookie: `${SESSION_COOKIE_NAME}=${superToken}` } },
      m.res
    );
    expect(m.getStatus()).toBe(200);

    // CONTENT_MANAGER blocked from enquiries:read -> 403
    const contentToken = signSessionToken(
      {
        sub: 'u-content',
        email: 'content@test.com',
        name: 'Content',
        role: 'CONTENT_MANAGER',
        exp: Math.floor(Date.now() / 1000) + 600,
      },
      TEST_SECRET
    );
    m = createMockRes();
    await enquiriesHandler(
      { method: 'GET', headers: { cookie: `${SESSION_COOKIE_NAME}=${contentToken}` } },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    // SALES_MANAGER blocked from products:manage & media:manage -> 403
    const salesToken = signSessionToken(
      {
        sub: 'u-sales',
        email: 'sales@test.com',
        name: 'Sales',
        role: 'SALES_MANAGER',
        exp: Math.floor(Date.now() / 1000) + 600,
      },
      TEST_SECRET
    );
    m = createMockRes();
    await productsHandler(
      { method: 'POST', headers: { cookie: `${SESSION_COOKIE_NAME}=${salesToken}` }, body: {} },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    m = createMockRes();
    await mediaHandler(
      { method: 'POST', headers: { cookie: `${SESSION_COOKIE_NAME}=${salesToken}` }, body: {} },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    // CONTENT_MANAGER allowed on content:manage but blocked from settings:manage -> 403
    m = createMockRes();
    await contentHandler(
      {
        method: 'GET',
        query: { type: 'settings' },
        headers: { cookie: `${SESSION_COOKIE_NAME}=${contentToken}` },
      },
      m.res
    );
    expect(m.getStatus()).toBe(403);

    // Invalid content type -> 400
    m = createMockRes();
    await contentHandler(
      {
        method: 'GET',
        query: { type: 'invalid' },
        headers: { cookie: `${SESSION_COOKIE_NAME}=${superToken}` },
      },
      m.res
    );
    expect(m.getStatus()).toBe(400);

    // Authorized requests return honest 503 DATABASE_UNAVAILABLE when @prisma/client is absent
    m = createMockRes();
    await categoriesHandler(
      { method: 'GET', headers: { cookie: `${SESSION_COOKIE_NAME}=${superToken}` } },
      m.res
    );
    expect(m.getStatus()).toBe(503);
    expect(m.getJson()?.code).toBe('DATABASE_UNAVAILABLE');

    m = createMockRes();
    await quotationsHandler(
      { method: 'GET', headers: { cookie: `${SESSION_COOKIE_NAME}=${salesToken}` } },
      m.res
    );
    expect(m.getStatus()).toBe(503);
    expect(m.getJson()?.code).toBe('DATABASE_UNAVAILABLE');

    m = createMockRes();
    await enquiriesHandler(
      {
        method: 'PATCH',
        headers: { cookie: `${SESSION_COOKIE_NAME}=${salesToken}` },
        body: { id: 'enq-1', status: 'INVALID_STATUS' },
      },
      m.res
    );
    expect(m.getStatus()).toBe(400);
  });

  it('health endpoint exposes only boolean readiness flags with no secrets', async () => {
    const m = createMockRes();
    await healthHandler({ method: 'GET', headers: {} }, m.res);
    expect(m.getStatus()).toBe(200);
    expect(m.getHeader('cache-control')).toContain('no-store');
    const json = m.getJson() as { ok?: boolean; readiness?: Record<string, boolean> };
    expect(json.ok).toBe(true);
    expect(json.readiness?.leadCaptureReady).toBe(false);
    expect(json.readiness?.databaseConfigured).toBe(false);
  });
});
