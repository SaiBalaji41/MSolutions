import { getServerEnv } from './auth';

export interface MinimalPrismaClient {
  adminUser: {
    findUnique: (args: unknown) => Promise<{
      id: string;
      name: string;
      email: string;
      passwordHash: string;
      role: 'SUPER_ADMIN' | 'CONTENT_MANAGER' | 'SALES_MANAGER';
      isActive: boolean;
    } | null>;
    update: (args: unknown) => Promise<unknown>;
  };
  category: {
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    findUnique: (args: unknown) => Promise<Record<string, unknown> | null>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
    delete: (args: unknown) => Promise<Record<string, unknown>>;
  };
  product: {
    count: (args?: unknown) => Promise<number>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
    delete: (args: unknown) => Promise<Record<string, unknown>>;
  };
  enquiry: {
    count: (args?: unknown) => Promise<number>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
  };
  quotation: {
    count: (args?: unknown) => Promise<number>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
  };
  project: {
    count: (args?: unknown) => Promise<number>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
    delete: (args: unknown) => Promise<Record<string, unknown>>;
  };
  article: {
    count: (args?: unknown) => Promise<number>;
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
    delete: (args: unknown) => Promise<Record<string, unknown>>;
  };
  resource: {
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<Record<string, unknown>>;
    update: (args: unknown) => Promise<Record<string, unknown>>;
    delete: (args: unknown) => Promise<Record<string, unknown>>;
  };
  siteSetting: {
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    upsert: (args: unknown) => Promise<Record<string, unknown>>;
  };
  auditLog: {
    findMany: (args?: unknown) => Promise<Array<Record<string, unknown>>>;
    create: (args: unknown) => Promise<unknown>;
  };
  $disconnect: () => Promise<void>;
}

/**
 * Dynamically loads @prisma/client so builds remain clean even before
 * `npm install @prisma/client prisma` is executed in the deployment environment.
 * Returns null when DATABASE_URL is absent or @prisma/client is not installed.
 */
export async function getPrismaClient(): Promise<MinimalPrismaClient | null> {
  const env = getServerEnv();
  if (!env.DATABASE_URL) return null;

  try {
    const prismaModuleName = '@prisma/client';
    const prismaMod = (await import(/* @vite-ignore */ prismaModuleName)) as {
      PrismaClient: new () => MinimalPrismaClient;
    };
    return new prismaMod.PrismaClient();
  } catch {
    return null;
  }
}

export function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[<>]/g, '').slice(0, maxLen);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export const ALLOWED_PUBLISH_STATUSES = new Set(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
export const ALLOWED_ENQUIRY_STATUSES = new Set([
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'PROPOSAL_SENT',
  'CONVERTED',
  'CLOSED',
]);
export const ALLOWED_QUOTATION_STATUSES = new Set([
  'NEW',
  'UNDER_REVIEW',
  'AWAITING_INFORMATION',
  'PROPOSAL_PREPARED',
  'SENT',
  'ACCEPTED',
  'REJECTED',
  'CLOSED',
]);
