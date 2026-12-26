import crypto from 'node:crypto';
import { hasPermission, type AdminPermission, type AdminRole } from './rbac';

export const SESSION_COOKIE_NAME = 'ms_admin_session';
export const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: Record<string, unknown>) => void;
    send?: (body: string) => void;
  };
}

export function getServerEnv(): Record<string, string | undefined> {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
}

export function getMissingBackendEnv(): string[] {
  const env = getServerEnv();
  const missing: string[] = [];
  if (!env.DATABASE_URL) missing.push('DATABASE_URL');
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 24) {
    missing.push('SESSION_SECRET (min 24 chars)');
  }
  return missing;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(payload: AdminSessionPayload, secret: string): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string, secret: string): AdminSessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, providedSig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as AdminSessionPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookie(headerValue: string | string[] | undefined, name: string): string | null {
  const raw = Array.isArray(headerValue) ? headerValue.join('; ') : headerValue;
  if (!raw) return null;
  const entries = raw.split(';');
  for (const entry of entries) {
    const [k, ...rest] = entry.trim().split('=');
    if (k === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function buildSessionCookie(token: string, maxAgeSeconds: number): string {
  const env = getServerEnv();
  const isProd = env.NODE_ENV === 'production';
  return [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
    isProd ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ');
}

export function requireAdminSession(
  req: ApiRequest,
  res: ApiResponse,
  requiredPermission?: AdminPermission
): AdminSessionPayload | null {
  const missing = getMissingBackendEnv();
  if (missing.length > 0) {
    res.status(503).json({
      ok: false,
      code: 'BACKEND_NOT_CONFIGURED',
      missing,
      error: `Backend is not configured yet. Missing: ${missing.join(', ')}`,
    });
    return null;
  }

  const secret = getServerEnv().SESSION_SECRET!;
  const token = parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
  if (!token) {
    res.status(401).json({ ok: false, error: 'Authentication required.' });
    return null;
  }

  const session = verifySessionToken(token, secret);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Invalid or expired session.' });
    return null;
  }

  if (requiredPermission && !hasPermission(session.role, requiredPermission)) {
    res.status(403).json({ ok: false, error: 'Insufficient permissions for this action.' });
    return null;
  }

  return session;
}
