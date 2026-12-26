import { requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const session = requireAdminSession(req, res, 'dashboard:read');
  if (!session) return;

  try {
    const prismaModuleName = '@prisma/client';
    const prismaMod = (await import(/* @vite-ignore */ prismaModuleName)) as {
      PrismaClient: new () => {
        product: { count: (args?: unknown) => Promise<number> };
        enquiry: { count: (args?: unknown) => Promise<number>; findMany: (args?: unknown) => Promise<unknown[]> };
        quotation: { count: (args?: unknown) => Promise<number> };
        project: { count: (args?: unknown) => Promise<number> };
        article: { count: (args?: unknown) => Promise<number> };
        auditLog: { findMany: (args?: unknown) => Promise<unknown[]> };
        $disconnect: () => Promise<void>;
      };
    };

    const prisma = new prismaMod.PrismaClient();
    try {
      const [
        totalProducts,
        activeProducts,
        totalEnquiries,
        newEnquiries,
        pendingQuotations,
        publishedProjects,
        publishedArticles,
        recentEnquiries,
        recentAuditLogs,
      ] = await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { status: 'PUBLISHED' } }),
        prisma.enquiry.count(),
        prisma.enquiry.count({ where: { status: 'NEW' } }),
        prisma.quotation.count({ where: { status: { in: ['NEW', 'UNDER_REVIEW', 'AWAITING_INFORMATION'] } } }),
        prisma.project.count({ where: { status: 'PUBLISHED' } }),
        prisma.article.count({ where: { status: 'PUBLISHED' } }),
        prisma.enquiry.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
        prisma.auditLog.findMany({ take: 8, orderBy: { createdAt: 'desc' } }),
      ]);

      return res.status(200).json({
        ok: true,
        metrics: {
          totalProducts,
          activeProducts,
          totalEnquiries,
          newEnquiries,
          pendingQuotations,
          publishedProjects,
          publishedArticles,
        },
        recentEnquiries,
        recentAuditLogs,
      });
    } finally {
      await prisma.$disconnect();
    }
  } catch {
    return res.status(500).json({ ok: false, error: 'Failed to load dashboard metrics from database.' });
  }
}
