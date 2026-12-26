import { getServerEnv, type ApiRequest, type ApiResponse } from './_lib/auth';

/**
 * Public Health & Readiness Check Endpoint (/api/health)
 * Designed for uptime monitors (Better Stack / UptimeRobot / Vercel checks).
 * Exposes ONLY boolean configuration flags — never exposes secrets, URLs, or emails.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const env = getServerEnv();
  const databaseConfigured = Boolean(env.DATABASE_URL);
  const authConfigured = Boolean(env.SESSION_SECRET && env.SESSION_SECRET.length >= 24);
  const emailConfigured = Boolean(
    env.RESEND_API_KEY && env.RESEND_FROM_EMAIL && env.ENQUIRY_TO_EMAIL
  );
  const webhookConfigured = Boolean(env.WEBHOOK_URL);
  const storageConfigured = Boolean(
    env.STORAGE_BUCKET && env.STORAGE_ACCESS_KEY_ID && env.STORAGE_SECRET_ACCESS_KEY
  );

  res.setHeader?.('Cache-Control', 'no-store, max-age=0');

  return res.status(200).json({
    ok: true,
    service: 'msolutions-api',
    status: 'ok',
    timestamp: new Date().toISOString(),
    readiness: {
      databaseConfigured,
      authConfigured,
      emailConfigured,
      webhookConfigured,
      storageConfigured,
      leadCaptureReady: databaseConfigured || emailConfigured || webhookConfigured,
    },
  });
}
