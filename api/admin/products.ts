import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { ALLOWED_PUBLISH_STATUSES, cleanText, getPrismaClient, slugify } from '../_lib/db';
import { isAllowedOrigin, safeParseJsonBody } from '../_lib/security';

function safeJsonArray(value: unknown, maxItems = 40): unknown[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems);
}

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
      const statusParam = cleanText(req.query?.status, 20).toUpperCase();
      const where = ALLOWED_PUBLISH_STATUSES.has(statusParam) ? { status: statusParam } : undefined;
      const items = await prisma.product.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        take: 200,
      });
      return res.status(200).json({ ok: true, items });
    } catch {
      return res.status(500).json({ ok: false, error: 'Failed to fetch products from database.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'DELETE') {
    const session = requireAdminSession(req, res, 'products:manage');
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
        const name = cleanText(body.name, 160);
        const categoryId = cleanText(body.categoryId, 80);
        const shortDescription = cleanText(body.shortDescription, 400);
        const description = cleanText(body.description, 4000);
        const rawSlug = cleanText(body.slug, 120) || slugify(name);
        const statusInput = cleanText(body.status, 20).toUpperCase() || 'DRAFT';

        if (name.length < 2 || !categoryId || !rawSlug) {
          return res.status(400).json({
            ok: false,
            error: 'Product name, valid slug, and categoryId are required.',
          });
        }
        if (!ALLOWED_PUBLISH_STATUSES.has(statusInput)) {
          return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
        }

        const created = await prisma.product.create({
          data: {
            name,
            slug: slugify(rawSlug),
            manufacturer: cleanText(body.manufacturer, 120) || null,
            modelNumber: cleanText(body.modelNumber, 120) || null,
            categoryId,
            shortDescription,
            description,
            specifications: safeJsonArray(body.specifications),
            features: safeJsonArray(body.features),
            applications: safeJsonArray(body.applications),
            images: safeJsonArray(body.images, 12),
            documents: safeJsonArray(body.documents, 10),
            warranty: cleanText(body.warranty, 240) || null,
            featured: body.featured === true,
            status: statusInput,
            seoTitle: cleanText(body.seoTitle, 160) || null,
            seoDescription: cleanText(body.seoDescription, 320) || null,
          },
        });

        await prisma.auditLog.create({
          data: {
            adminId: session.sub,
            action: 'PRODUCT_CREATE',
            entityType: 'Product',
            entityId: String(created.id ?? ''),
          },
        });

        return res.status(201).json({ ok: true, item: created });
      }

      if (req.method === 'PATCH') {
        const id = cleanText(body.id, 80);
        if (!id) {
          return res.status(400).json({ ok: false, error: 'Product id is required.' });
        }

        const data: Record<string, unknown> = {};
        if (typeof body.name === 'string' && cleanText(body.name, 160).length >= 2) {
          data.name = cleanText(body.name, 160);
        }
        if (typeof body.shortDescription === 'string') {
          data.shortDescription = cleanText(body.shortDescription, 400);
        }
        if (typeof body.description === 'string') {
          data.description = cleanText(body.description, 4000);
        }
        if (typeof body.manufacturer === 'string') {
          data.manufacturer = cleanText(body.manufacturer, 120) || null;
        }
        if (typeof body.modelNumber === 'string') {
          data.modelNumber = cleanText(body.modelNumber, 120) || null;
        }
        if (typeof body.warranty === 'string') {
          data.warranty = cleanText(body.warranty, 240) || null;
        }
        if (typeof body.featured === 'boolean') data.featured = body.featured;
        if (typeof body.status === 'string') {
          const st = cleanText(body.status, 20).toUpperCase();
          if (!ALLOWED_PUBLISH_STATUSES.has(st)) {
            return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
          }
          data.status = st;
        }
        if (Array.isArray(body.specifications)) data.specifications = safeJsonArray(body.specifications);
        if (Array.isArray(body.features)) data.features = safeJsonArray(body.features);
        if (Array.isArray(body.applications)) data.applications = safeJsonArray(body.applications);
        if (Array.isArray(body.images)) data.images = safeJsonArray(body.images, 12);
        if (Array.isArray(body.documents)) data.documents = safeJsonArray(body.documents, 10);

        if (Object.keys(data).length === 0) {
          return res.status(400).json({ ok: false, error: 'No valid update fields supplied.' });
        }

        const updated = await prisma.product.update({ where: { id }, data });
        await prisma.auditLog.create({
          data: {
            adminId: session.sub,
            action: 'PRODUCT_UPDATE',
            entityType: 'Product',
            entityId: id,
          },
        });
        return res.status(200).json({ ok: true, item: updated });
      }

      const id = cleanText(body.id, 80);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'Product id is required.' });
      }
      await prisma.product.delete({ where: { id } });
      await prisma.auditLog.create({
        data: {
          adminId: session.sub,
          action: 'PRODUCT_DELETE',
          entityType: 'Product',
          entityId: id,
        },
      });
      return res.status(200).json({ ok: true });
    } catch {
      return res.status(500).json({ ok: false, error: 'Product database operation failed.' });
    } finally {
      await prisma.$disconnect();
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
