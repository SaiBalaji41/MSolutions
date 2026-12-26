import { getServerEnv, requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { isAllowedOrigin, safeParseJsonBody, validateUploadMetadata } from '../_lib/security';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const session = requireAdminSession(req, res, 'media:manage');
  if (!session) return;

  if (req.method === 'POST') {
    if (!isAllowedOrigin(req.headers, getServerEnv().VITE_SITE_URL)) {
      return res.status(403).json({ ok: false, error: 'Cross-origin request denied.' });
    }
    const env = getServerEnv();
    if (!env.STORAGE_BUCKET || !env.STORAGE_ACCESS_KEY_ID || !env.STORAGE_SECRET_ACCESS_KEY) {
      return res.status(503).json({
        ok: false,
        code: 'STORAGE_NOT_CONFIGURED',
        error:
          'Cloud object storage is not configured. Set STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_ACCESS_KEY_ID, and STORAGE_SECRET_ACCESS_KEY.',
      });
    }

    const body = safeParseJsonBody(req.body);
    if (!body) {
      return res.status(400).json({ ok: false, error: 'Invalid or oversized JSON payload.' });
    }

    const validation = validateUploadMetadata({
      fileName: typeof body?.fileName === 'string' ? body.fileName : '',
      mimeType: typeof body?.mimeType === 'string' ? body.mimeType : '',
      sizeBytes: typeof body?.sizeBytes === 'number' ? body.sizeBytes : 0,
    });

    if (!validation.ok) {
      return res.status(400).json({ ok: false, error: validation.error });
    }

    return res.status(501).json({
      ok: false,
      safeName: validation.safeName,
      error: 'File passed MIME/extension/size validation. Connect your S3/R2 SDK presigner to complete live upload.',
    });
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
