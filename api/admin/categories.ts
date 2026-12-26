import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { ALLOWED_PUBLISH_STATUSES, cleanText, getPrismaClient, slugify } from '../_lib/db';
import { isAllowedOrigin, safeParseJsonBody } from '../_lib/security';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const session = requireAdminSession(req, res, 'products:read');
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
      const items = await prisma.category.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        take: 100,
      });
      return res.status(200).json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Failed to fetch categories.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'DELETE') {
    const session = requireAdminSession(req, res, 'categories:manage');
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
        const name = cleanText(body.name, 120);
        const description = cleanText(body.description, 500);
        const slug = slugify(cleanText(body.slug, 120) || name);
        const status = cleanText(body.status, 20).toUpperCase() || 'DRAFT';
        if (name.length < 2 || !slug) {
          return res.status(400).json({ ok: false, error: 'Category name and slug are required.' });
        }
        if (!ALLOWED_PUBLISH_STATUSES.has(status)) {
          return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
        }
        const created = await prisma.category.create({
          data: {
            name,
            slug,
            description,
            image: cleanText(body.image, 300) || null,
            sortOrder: typeof body.sortOrder === 'number' ? Math.trunc(body.sortOrder) : 0,
            status,
            seoTitle: cleanText(body.seoTitle, 160) || null,
            seoDescription: cleanText(body.seoDescription, 320) || null,
          },
        });
        await prisma.auditLog.create({
          data: {
            adminId: session.sub,
            action: 'CATEGORY_CREATE',
            entityType: 'Category',
            entityId: String(created.id ?? ''),
          },
        });
        return res.status(201).json({ ok: true, item: created });
      }

      const id = cleanText(body.id, 80);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'Category id is required.' });
      }

      if (req.method === 'PATCH') {
        const data: Record<string, unknown> = {};
        if (typeof body.name === 'string' && cleanText(body.name, 120).length >= 2) {
          data.name = cleanText(body.name, 120);
        }
        if (typeof body.description === 'string') data.description = cleanText(body.description, 500);
        if (typeof body.sortOrder === 'number') data.sortOrder = Math.trunc(body.sortOrder);
        if (typeof body.status === 'string') {
          const st = cleanText(body.status, 20).toUpperCase();
          if (!ALLOWED_PUBLISH_STATUSES.has(st)) {
            return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
          }
          data.status = st;
        }
        if (Object.keys(data).length === 0) {
          return res.status(400).json({ ok: false, error: 'No valid update fields supplied.' });
        }
        const updated = await prisma.category.update({ where: { id }, data });
        await prisma.auditLog.create({
          data: {
            adminId: session.sub,
            action: 'CATEGORY_UPDATE',
            entityType: 'Category',
            entityId: id,
          },
        });
        return res.status(200).json({ ok: true, item: updated });
      }

      // Safe deletion guard: refuse deleting category while products remain attached
      const attachedProducts = await prisma.product.count({ where: { categoryId: id } });
      if (attachedProducts > 0) {
        return res.status(409).json({
          ok: false,
          error: `Cannot delete category with ${attachedProducts} attached product(s). Reassign or remove them first.`,
        });
      }

      await prisma.category.delete({ where: { id } });
      await prisma.auditLog.create({
        data: {
          adminId: session.sub,
          action: 'CATEGORY_DELETE',
          entityType: 'Category',
          entityId: id,
        },
      });
      return res.status(200).json({ ok: true });
    } catch {
      return res.status(500).json({ ok: false, error: 'Category database operation failed.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
