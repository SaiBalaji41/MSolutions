import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { ALLOWED_ENQUIRY_STATUSES, cleanText, getPrismaClient } from '../_lib/db';
import { isAllowedOrigin, safeCsvCell, safeParseJsonBody } from '../_lib/security';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const isExport = req.query?.format === 'csv';
    const session = requireAdminSession(
      req,
      res,
      isExport ? 'enquiries:export' : 'enquiries:read'
    );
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
      const rows = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });

      if (isExport) {
        const header = ['Reference', 'Name', 'Phone', 'Email', 'Type', 'Location', 'Status', 'CreatedAt'];
        const csvLines = [
          header.map(safeCsvCell).join(','),
          ...rows.map((r) =>
            [
              r.referenceNumber,
              r.customerName,
              r.phone,
              r.email ?? '',
              r.enquiryType,
              r.location,
              r.status,
              r.createdAt,
            ]
              .map(safeCsvCell)
              .join(',')
          ),
        ];
        res.setHeader?.('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader?.('Content-Disposition', 'attachment; filename="msolutions-enquiries.csv"');
        return res.status(200).send?.(csvLines.join('\n'));
      }

      return res.status(200).json({ ok: true, items: rows });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to fetch enquiries.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  if (req.method === 'PATCH') {
    const session = requireAdminSession(req, res, 'enquiries:write');
    if (!session) return;

    if (!isAllowedOrigin(req.headers, getServerEnv().VITE_SITE_URL)) {
      return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
    }

    const body = safeParseJsonBody(req.body);
    if (!body) {
      return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload.' });
    }

    const id = cleanText(body.id, 80);
    if (!id) {
      return res.status(400).json({ ok: false, error: 'Enquiry id is required.' });
    }

    const data: Record<string, unknown> = {};
    if (typeof body.status === 'string') {
      const st = cleanText(body.status, 30).toUpperCase();
      if (!ALLOWED_ENQUIRY_STATUSES.has(st)) {
        return res.status(400).json({ ok: false, error: 'Invalid enquiry status.' });
      }
      data.status = st;
    }
    if (typeof body.internalNotes === 'string') {
      data.internalNotes = cleanText(body.internalNotes, 2000);
    }
    if (typeof body.assignedAdminId === 'string') {
      data.assignedAdminId = cleanText(body.assignedAdminId, 80) || null;
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid update fields supplied.' });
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
      const updated = await prisma.enquiry.update({ where: { id }, data });
      await prisma.auditLog.create({
        data: {
          adminId: session.sub,
          action: 'ENQUIRY_UPDATE',
          entityType: 'Enquiry',
          entityId: id,
        },
      });
      return res.status(200).json({ ok: true, item: updated });
    } catch {
      return res.status(500).json({ ok: false, error: 'Unable to update enquiry.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
