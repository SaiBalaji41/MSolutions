/**
 * Controlled Admin Bootstrap Script (NO default passwords, NO fabricated production customers).
 *
 * Usage after configuring DATABASE_URL and running migrations:
 *   BOOTSTRAP_ADMIN_NAME="Your Name" \
 *   BOOTSTRAP_ADMIN_EMAIL="admin@your-domain.com" \
 *   BOOTSTRAP_ADMIN_PASSWORD="<strong-random-password>" \
 *   npx tsx prisma/seed.ts
 *
 * Optional development categories: pass DEMO_SEED=true (never run DEMO_SEED on production).
 */
import crypto from 'node:crypto';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function run() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() || 'Super Administrator';

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured. Aborting bootstrap.');
  }
  if (!email || !password || password.length < 12) {
    throw new Error(
      'Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD (minimum 12 characters).'
    );
  }

  // Dynamic import keeps frontend builds decoupled before Prisma Client generation
  const prismaModuleName = '@prisma/client';
  const prismaMod = (await import(/* @vite-ignore */ prismaModuleName)) as {
    PrismaClient: new () => {
      adminUser: {
        upsert: (args: unknown) => Promise<unknown>;
      };
      category: {
        upsert: (args: unknown) => Promise<unknown>;
      };
      $disconnect: () => Promise<void>;
    };
  };

  const prisma = new prismaMod.PrismaClient();
  try {
    await prisma.adminUser.upsert({
      where: { email },
      update: { name, role: 'SUPER_ADMIN', isActive: true },
      create: {
        name,
        email,
        passwordHash: hashPassword(password),
        role: 'SUPER_ADMIN',
        isActive: true,
      },
    });
    console.log(`Bootstrapped SUPER_ADMIN account for ${email}`);

    if (process.env.DEMO_SEED === 'true') {
      const demoCategories = [
        { slug: 'solar-panels', name: 'Solar Panels', description: 'Photovoltaic modules (demo category).' },
        { slug: 'solar-inverters', name: 'Solar Inverters', description: 'DC-to-AC inverters (demo category).' },
        { slug: 'solar-batteries', name: 'Solar Batteries', description: 'Energy storage (demo category).' },
      ];
      for (let i = 0; i < demoCategories.length; i += 1) {
        const c = demoCategories[i];
        await prisma.category.upsert({
          where: { slug: c.slug },
          update: {},
          create: { ...c, sortOrder: i, status: 'DRAFT' },
        });
      }
      console.log('Seeded 3 DRAFT demo categories (no customer enquiries seeded).');
    }
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
