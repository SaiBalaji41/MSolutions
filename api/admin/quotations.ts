import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { ALLOWED_QUOTATION_STATUSES, cleanText, getPrismaClient } from '../_lib/db';
import { isAllowedOrigin, safeParseJsonBody } from '../_lib/security';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const session = requireAdminSession(req, res, 'quotations:read');
    if (!session) return;

    const prisma = await getPrismaClient();
    if (!prisma) {
      return res.status(503).json({
        ok: false,
        code: 'DATABASE_UNAVAILABLE',
        error: 'Database client (@prisma/client) or DATABASE_URL is not configured yet.',
      });
    }

    try {
      const items = await prisma.quotation.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
      });
      return res.status(200).json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Failed to load quotations.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const session = requireAdminSession(req, res, 'quotations:manage');
    if (!session) return;

    if (!isAllowedOrigin(req.headers, getServerEnv().VITE_SITE_URL)) {
      return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
    }

    const body = safeParseJsonBody(req.body);
    if (!body) {
      return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload.' });
    }

    const prisma = await getPrismaClient();
    if (!prisma) {
      return res.status(503).json({
        ok: false,
        code: 'DATABASE_UNAVAILABLE',
        error: 'Database client (@prisma/client) or DATABASE_URL is not configured yet.',
      });
    }

    try {
      if (req.method === 'POST') {
        const systemType = cleanText(body.systemType, 80);
        if (!systemType) {
          return res.status(400).json({ ok: false, error: 'systemType is required.' });
        }
        const referenceNumber = `MSQ-${Date.now().toString().slice(-6)}`;
        const created = await prisma.quotation.create({
          data: {
            referenceNumber,
            enquiryId: cleanText(body.enquiryId, 80) || null,
            systemType,
            estimatedCapacity: cleanText(body.estimatedCapacity, 60) || null,
            projectDetails:
              body.projectDetails && typeof body.projectDetails === 'object' ? body.projectDetails : {},
            status: 'NEW',
            internalNotes: cleanText(body.internalNotes, 2000) || null,
            assignedAdminId: session.sub,
          },
        });
        await prisma.auditLog.create({
          data: {
            adminId: session.sub,
            action: 'QUOTATION_CREATE',
            entityType: 'Quotation',
            entityId: String(created.id ?? ''),
          },
        });
        return res.status(201).json({ ok: true, item: created });
      }

      const id = cleanText(body.id, 80);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'Quotation id is required.' });
      }
      const data: Record<string, unknown> = {};
      if (typeof body.status === 'string') {
        const st = cleanText(body.status, 40).toUpperCase();
        if (!ALLOWED_QUOTATION_STATUSES.has(st)) {
          return res.status(400).json({ ok: false, error: 'Invalid quotation status.' });
        }
        data.status = st;
      }
      if (typeof body.internalNotes === 'string') {
        data.internalNotes = cleanText(body.internalNotes, 2000);
      }
      if (typeof body.estimatedCapacity === 'string') {
        data.estimatedCapacity = cleanText(body.estimatedCapacity, 60) || null;
      }
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ ok: false, error: 'No valid update fields supplied.' });
      }

      const updated = await prisma.quotation.update({ where: { id }, data });
      await prisma.auditLog.create({
        data: {
          adminId: session.sub,
          action: 'QUOTATION_UPDATE',
          entityType: 'Quotation',
          entityId: id,
        },
      });
      return res.status(200).json({ ok: true, item: updated });
    } catch {
      return res.status(500).json({ ok: false, error: 'Quotation database operation failed.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
