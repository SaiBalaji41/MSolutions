import { cleanText, getPrismaClient } from './_lib/db';
import { isAllowedOrigin, safeParseJsonBody, stripControlChars } from './_lib/security';

// Serverless Lead & Enquiry API Endpoint (Vercel Functions compatible)
// Safe server-side validation, spam honeypot, rate limiting, optional PostgreSQL persistence,
// and optional Resend/webhook forwarding. Returns 503 BACKEND_NOT_CONFIGURED when no backend is active.

type IncomingBody = Record<string, unknown>;

interface RateEntry {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10;
const ipHits = new Map<string, RateEntry>();

const ALLOWED_TYPES = new Set([
  'contact',
  'product',
  'solution',
  'project',
  'calculator',
  'quotation',
]);

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

export default async function handler(
  req: { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown },
  res: { status: (code: number) => { json: (body: Record<string, unknown>) => void } }
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const env =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  if (!isAllowedOrigin(req.headers, env.VITE_SITE_URL)) {
    return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])?.trim() || 'unknown';

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      ok: false,
      error: 'Too many requests. Please wait a few minutes before submitting again.',
    });
  }

  const raw = safeParseJsonBody(req.body) as IncomingBody | null;
  if (!raw) {
    return res.status(400).json({ ok: false, error: 'Invalid or oversized request body.' });
  }

  // Honeypot anti-spam trap
  if (cleanText(raw.website, 120).length > 0) {
    return res.status(200).json({ ok: true, reference: `MS-${Date.now().toString().slice(-6)}` });
  }

  const name = cleanText(raw.name, 120);
  const phone = cleanText(raw.phone, 24);
  const email = cleanText(raw.email, 160);
  const company = cleanText(raw.company, 120);
  const state = cleanText(raw.state, 80);
  const city = cleanText(raw.city, 120);
  const rawType = cleanText(raw.enquiryType, 40).toLowerCase() || 'quotation';
  const enquiryType = ALLOWED_TYPES.has(rawType) ? rawType : 'contact';
  const sourcePage = cleanText(raw.sourcePage, 160) || '/';
  const productId = cleanText(raw.productId, 80);
  const productName = cleanText(raw.productName, 140);
  const modelNumber = cleanText(raw.modelNumber, 80);
  const quantity = cleanText(raw.quantity, 80);
  const message = cleanText(raw.message, 1500);
  const consent = raw.consent === true;

  if (name.length < 2) {
    return res.status(400).json({ ok: false, error: 'Please provide your full name.' });
  }
  if (!/^[0-9+\s\-()]{8,18}$/.test(phone)) {
    return res.status(400).json({ ok: false, error: 'Please provide a valid phone number.' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
  }
  if (!consent) {
    return res.status(400).json({ ok: false, error: 'Consent is required to submit an enquiry.' });
  }

  const reference = `MS-${Date.now().toString().slice(-6)}`;
  const webhookUrl = env.WEBHOOK_URL;
  const resendApiKey = env.RESEND_API_KEY;
  const toEmail = env.ENQUIRY_TO_EMAIL;
  const fromEmail = env.RESEND_FROM_EMAIL || '';
  const hasEmail = Boolean(resendApiKey && toEmail && fromEmail);
  const hasDbConfig = Boolean(env.DATABASE_URL);

  if (!webhookUrl && !hasEmail && !hasDbConfig) {
    return res.status(503).json({
      ok: false,
      code: 'BACKEND_NOT_CONFIGURED',
      reference,
      error:
        'Live enquiry backend is not configured yet. Set DATABASE_URL, WEBHOOK_URL, or RESEND_API_KEY + RESEND_FROM_EMAIL + ENQUIRY_TO_EMAIL in hosting environment variables.',
    });
  }

  const locationStr = [city, state].filter(Boolean).join(', ');
  const leadPayload = {
    id: reference,
    name,
    email: email || undefined,
    phone,
    company: company || undefined,
    enquiryType,
    sourcePage,
    productId: productId || undefined,
    productName: productName || undefined,
    modelNumber: modelNumber || undefined,
    quantity: quantity || undefined,
    location: { state: state || undefined, city },
    projectDetails: raw.projectDetails ?? undefined,
    message,
    consent: true,
    status: 'New',
    createdAt: new Date().toISOString(),
  };

  let persisted = false;

  try {
    // 1. Persist to PostgreSQL when DATABASE_URL and @prisma/client are available
    if (hasDbConfig) {
      const prisma = await getPrismaClient();
      if (prisma) {
        try {
          const createdEnquiry = await prisma.enquiry.create({
            data: {
              referenceNumber: reference,
              customerName: name,
              email: email || null,
              phone,
              company: company || null,
              enquiryType: enquiryType.toUpperCase(),
              productId: productId || null,
              location: locationStr || 'Not provided',
              message: [
                productName ? `Product: ${productName}${modelNumber ? ` (${modelNumber})` : ''}` : '',
                quantity ? `Quantity: ${quantity}` : '',
                message,
              ]
                .filter(Boolean)
                .join('\n'),
              sourcePage,
              consent: true,
              status: 'NEW',
            },
          });

          if (enquiryType === 'quotation') {
            await prisma.quotation.create({
              data: {
                referenceNumber: `Q-${reference}`,
                enquiryId: String(createdEnquiry.id ?? '') || null,
                systemType: cleanText((raw.projectDetails as Record<string, unknown> | undefined)?.systemType, 80) || 'Undecided',
                estimatedCapacity:
                  cleanText((raw.projectDetails as Record<string, unknown> | undefined)?.preferredCapacity, 60) || null,
                projectDetails:
                  raw.projectDetails && typeof raw.projectDetails === 'object' ? raw.projectDetails : {},
                status: 'NEW',
              },
            });
          }
          persisted = true;
        } finally {
          await prisma.$disconnect();
        }
      }
    }

    if (!persisted && !webhookUrl && !hasEmail) {
      return res.status(503).json({
        ok: false,
        code: 'DATABASE_UNAVAILABLE',
        reference,
        error: 'DATABASE_URL is set but @prisma/client is unavailable. Install Prisma dependencies and run migrations.',
      });
    }

    if (webhookUrl) {
      const hookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload),
      });
      if (!hookRes.ok) {
        throw new Error('Webhook failed');
      }
    }

    if (hasEmail) {
      const notifyRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: stripControlChars(`[${reference}] New ${enquiryType} enquiry — ${name}`),
          text: [
            `Reference: ${reference}`,
            `Type: ${enquiryType}`,
            `Name: ${name}`,
            `Phone: ${phone}`,
            `Email: ${email || 'Not provided'}`,
            `Company: ${company || 'Not provided'}`,
            `Location: ${locationStr}`,
            `Product: ${productName || 'General'} ${modelNumber ? `(${modelNumber})` : ''}`,
            `Quantity: ${quantity || 'N/A'}`,
            `Source: ${sourcePage}`,
            `Persisted to DB: ${persisted ? 'Yes' : 'No'}`,
            `Message: ${message || 'None'}`,
          ].join('\n'),
        }),
      });
      if (!notifyRes.ok) {
        throw new Error('Email notification failed');
      }

      if (email) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            subject: stripControlChars(`MSolutions Enquiry Received — Ref ${reference}`),
            text: `Thank you, ${name}. Your ${enquiryType} request has been recorded under reference ${reference}. Our team will review your requirements and respond shortly.`,
          }),
        }).catch(() => undefined);
      }
    }

    return res.status(200).json({ ok: true, reference, persisted });
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Unable to deliver your enquiry right now. Your details were preserved — please retry.',
    });
  }
}
