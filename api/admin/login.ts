import {
  SESSION_TTL_SECONDS,
  buildSessionCookie,
  getMissingBackendEnv,
  getServerEnv,
  signSessionToken,
  verifyPassword,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth';
import { getPermissionsForRole, type AdminRole } from '../_lib/rbac';
import { isAllowedOrigin, safeParseJsonBody } from '../_lib/security';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function isBlocked(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 8;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (!isAllowedOrigin(req.headers, getServerEnv().VITE_SITE_URL)) {
    return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
  }

  const missing = getMissingBackendEnv();
  if (missing.length > 0) {
    return res.status(503).json({
      ok: false,
      code: 'BACKEND_NOT_CONFIGURED',
      missing,
      error: `Database or session secret not configured. Missing: ${missing.join(', ')}`,
    });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])?.trim() || 'unknown';
  if (isBlocked(ip)) {
    return res.status(429).json({
      ok: false,
      error: 'Too many login attempts. Try again in 15 minutes.',
    });
  }

  const body = safeParseJsonBody(req.body);
  if (!body) {
    return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload.' });
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'Email and password are required.' });
  }

  try {
    const prismaModuleName = '@prisma/client';
    const prismaMod = (await import(/* @vite-ignore */ prismaModuleName)) as {
      PrismaClient: new () => {
        adminUser: {
          findUnique: (args: unknown) => Promise<{
            id: string;
            name: string;
            email: string;
            passwordHash: string;
            role: AdminRole;
            isActive: boolean;
          } | null>;
          update: (args: unknown) => Promise<unknown>;
        };
        auditLog: {
          create: (args: unknown) => Promise<unknown>;
        };
        $disconnect: () => Promise<void>;
      };
    };

    const prisma = new prismaMod.PrismaClient();
    try {
      const user = await prisma.adminUser.findUnique({ where: { email } });
      if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ ok: false, error: 'Invalid credentials or inactive account.' });
      }

      const secret = getServerEnv().SESSION_SECRET!;
      const token = signSessionToken(
        {
          sub: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
        },
        secret
      );

      await prisma.adminUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
      await prisma.auditLog.create({
        data: {
          adminId: user.id,
          action: 'ADMIN_LOGIN',
          entityType: 'AdminUser',
          entityId: user.id,
        },
      });

      res.setHeader?.('Set-Cookie', buildSessionCookie(token, SESSION_TTL_SECONDS));
      return res.status(200).json({
        ok: true,
        admin: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: getPermissionsForRole(user.role),
        },
      });
    } finally {
      await prisma.$disconnect();
    }
  } catch {
    return res.status(500).json({
      ok: false,
      error: 'Unable to authenticate right now. Confirm database migrations and Prisma Client generation.',
    });
  }
}
