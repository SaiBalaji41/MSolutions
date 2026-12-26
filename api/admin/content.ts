import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { ALLOWED_PUBLISH_STATUSES, cleanText, getPrismaClient, slugify } from '../_lib/db';
import { isAllowedOrigin, isSafeHttpUrl, safeParseJsonBody } from '../_lib/security';

const ALLOWED_CONTENT_TYPES = new Set(['projects', 'articles', 'resources', 'settings']);

/**
 * Unified RBAC-protected Admin Content & Settings API (/api/admin/content?type=...)
 * Matches routes declared in src/App.tsx for projects, articles, resources, and website settings.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const typeParam = cleanText(req.query?.type, 20).toLowerCase() || 'projects';
  if (!ALLOWED_CONTENT_TYPES.has(typeParam)) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid content type. Allowed: projects, articles, resources, settings.',
    });
  }

  const requiredPerm = typeParam === 'settings' ? 'settings:manage' : 'content:manage';
  const session = requireAdminSession(req, res, requiredPerm);
  if (!session) return;

  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'PATCH' && req.method !== 'DELETE') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (req.method !== 'GET' && !isAllowedOrigin(req.headers, getServerEnv().VITE_SITE_URL)) {
    return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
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
    if (req.method === 'GET') {
      if (typeParam === 'projects') {
        const items = await prisma.project.findMany({ orderBy: { updatedAt: 'desc' }, take: 200 });
        return res.status(200).json({ ok: true, items });
      }
      if (typeParam === 'articles') {
        const items = await prisma.article.findMany({ orderBy: { updatedAt: 'desc' }, take: 200 });
        return res.status(200).json({ ok: true, items });
      }
      if (typeParam === 'resources') {
        const items = await prisma.resource.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
        return res.status(200).json({ ok: true, items });
      }
      const items = await prisma.siteSetting.findMany({ take: 100 });
      return res.status(200).json({ ok: true, items });
    }

    const body = safeParseJsonBody(req.body);
    if (!body) {
      return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload.' });
    }

    if (typeParam === 'settings') {
      const key = cleanText(body.key, 80);
      const value = cleanText(body.value, 2000);
      if (!key || !/^[a-z0-9._-]+$/i.test(key)) {
        return res.status(400).json({ ok: false, error: 'Valid setting key is required.' });
      }
      const item = await prisma.siteSetting.upsert({
        where: { key },
        create: { key, value, updatedBy: session.sub },
        update: { value, updatedBy: session.sub },
      });
      await prisma.auditLog.create({
        data: { adminId: session.sub, action: 'SETTING_UPSERT', entityType: 'SiteSetting', entityId: key },
      });
      return res.status(200).json({ ok: true, item });
    }

    if (req.method === 'DELETE') {
      const id = cleanText(body.id, 80);
      if (!id) return res.status(400).json({ ok: false, error: 'Record id is required.' });
      if (typeParam === 'projects') await prisma.project.delete({ where: { id } });
      else if (typeParam === 'articles') await prisma.article.delete({ where: { id } });
      else await prisma.resource.delete({ where: { id } });
      await prisma.auditLog.create({
        data: { adminId: session.sub, action: `${typeParam.toUpperCase()}_DELETE`, entityType: typeParam, entityId: id },
      });
      return res.status(200).json({ ok: true });
    }

    if (typeParam === 'projects') {
      const title = cleanText(body.title, 160);
      const status = cleanText(body.status, 20).toUpperCase() || 'DRAFT';
      if (!ALLOWED_PUBLISH_STATUSES.has(status)) {
        return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
      }
      if (req.method === 'POST') {
        if (title.length < 2) return res.status(400).json({ ok: false, error: 'Project title is required.' });
        const created = await prisma.project.create({
          data: {
            title,
            slug: slugify(cleanText(body.slug, 120) || title),
            category: cleanText(body.category, 60) || 'General',
            location: cleanText(body.location, 120) || null,
            description: cleanText(body.description, 4000),
            images: Array.isArray(body.images) ? body.images.slice(0, 12) : [],
            systemCapacity: cleanText(body.systemCapacity, 60) || null,
            featured: body.featured === true,
            status,
          },
        });
        await prisma.auditLog.create({
          data: { adminId: session.sub, action: 'PROJECT_CREATE', entityType: 'Project', entityId: String(created.id ?? '') },
        });
        return res.status(201).json({ ok: true, item: created });
      }
      const id = cleanText(body.id, 80);
      if (!id) return res.status(400).json({ ok: false, error: 'Project id is required.' });
      const updated = await prisma.project.update({
        where: { id },
        data: {
          ...(title ? { title } : {}),
          ...(typeof body.description === 'string' ? { description: cleanText(body.description, 4000) } : {}),
          ...(typeof body.location === 'string' ? { location: cleanText(body.location, 120) || null } : {}),
          ...(typeof body.featured === 'boolean' ? { featured: body.featured } : {}),
          status,
        },
      });
      await prisma.auditLog.create({
        data: { adminId: session.sub, action: 'PROJECT_UPDATE', entityType: 'Project', entityId: id },
      });
      return res.status(200).json({ ok: true, item: updated });
    }

    if (typeParam === 'articles') {
      const title = cleanText(body.title, 180);
      const status = cleanText(body.status, 20).toUpperCase() || 'DRAFT';
      if (!ALLOWED_PUBLISH_STATUSES.has(status)) {
        return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
      }
      if (req.method === 'POST') {
        if (title.length < 2) return res.status(400).json({ ok: false, error: 'Article title is required.' });
        const created = await prisma.article.create({
          data: {
            title,
            slug: slugify(cleanText(body.slug, 140) || title),
            excerpt: cleanText(body.excerpt, 400),
            content: Array.isArray(body.content) ? body.content.slice(0, 100) : [],
            featuredImage: cleanText(body.featuredImage, 300) || null,
            authorId: session.sub,
            status,
            publishedAt: status === 'PUBLISHED' ? new Date() : null,
          },
        });
        await prisma.auditLog.create({
          data: { adminId: session.sub, action: 'ARTICLE_CREATE', entityType: 'Article', entityId: String(created.id ?? '') },
        });
        return res.status(201).json({ ok: true, item: created });
      }
      const id = cleanText(body.id, 80);
      if (!id) return res.status(400).json({ ok: false, error: 'Article id is required.' });
      const updated = await prisma.article.update({
        where: { id },
        data: {
          ...(title ? { title } : {}),
          ...(typeof body.excerpt === 'string' ? { excerpt: cleanText(body.excerpt, 400) } : {}),
          status,
          ...(status === 'PUBLISHED' ? { publishedAt: new Date() } : {}),
        },
      });
      await prisma.auditLog.create({
        data: { adminId: session.sub, action: 'ARTICLE_UPDATE', entityType: 'Article', entityId: id },
      });
      return res.status(200).json({ ok: true, item: updated });
    }

    // resources
    const title = cleanText(body.title, 160);
    const fileUrl = cleanText(body.fileUrl, 500);
    const status = cleanText(body.status, 20).toUpperCase() || 'DRAFT';
    if (!ALLOWED_PUBLISH_STATUSES.has(status)) {
      return res.status(400).json({ ok: false, error: 'Invalid publish status.' });
    }
    if (req.method === 'POST') {
      if (title.length < 2 || !fileUrl || !isSafeHttpUrl(fileUrl)) {
        return res.status(400).json({ ok: false, error: 'Valid title and http(s) fileUrl are required.' });
      }
      const created = await prisma.resource.create({
        data: {
          title,
          description: cleanText(body.description, 400) || null,
          fileUrl,
          fileType: cleanText(body.fileType, 40) || 'application/pdf',
          fileSize: typeof body.fileSize === 'number' ? Math.trunc(body.fileSize) : null,
          category: cleanText(body.category, 60) || 'General',
          status,
        },
      });
      await prisma.auditLog.create({
        data: { adminId: session.sub, action: 'RESOURCE_CREATE', entityType: 'Resource', entityId: String(created.id ?? '') },
      });
      return res.status(201).json({ ok: true, item: created });
    }
    const id = cleanText(body.id, 80);
    if (!id) return res.status(400).json({ ok: false, error: 'Resource id is required.' });
    const updated = await prisma.resource.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(typeof body.description === 'string' ? { description: cleanText(body.description, 400) || null } : {}),
        status,
      },
    });
    await prisma.auditLog.create({
      data: { adminId: session.sub, action: 'RESOURCE_UPDATE', entityType: 'Resource', entityId: id },
    });
    return res.status(200).json({ ok: true, item: updated });
  } catch {
    return res.status(500).json({ ok: false, error: 'Content database operation failed.' });
  } finally {
    await prisma.$disconnect();
  }
}
