export const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export const ALLOWED_UPLOAD_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_JSON_BODY_BYTES = 32 * 1024; // 32 KB

export function sanitizeFilename(rawName: string): string {
  const base = rawName.split(/[/\\]/).pop() ?? 'file';
  return base
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function validateUploadMetadata(input: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: boolean; error?: string; safeName?: string } {
  const safeName = sanitizeFilename(input.fileName);
  const extMatch = safeName.match(/(\.[a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : '';

  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: `File extension "${ext || 'none'}" is not permitted. Allowed: JPG, PNG, WebP, PDF.`,
    };
  }
  if (!ALLOWED_UPLOAD_MIMES.has(input.mimeType.toLowerCase())) {
    return {
      ok: false,
      error: `MIME type "${input.mimeType}" is not permitted.`,
    };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, error: 'File appears to be empty.' };
  }
  if (input.sizeBytes > MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'File exceeds the 10 MB maximum size limit.' };
  }

  return { ok: true, safeName };
}

/** Prevents CSV spreadsheet formula injection (=, +, -, @). */
export function safeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/** Safely parses JSON string/object payloads with size cap to prevent DoS or uncaught SyntaxError. */
export function safeParseJsonBody(body: unknown): Record<string, unknown> | null {
  if (body === null || body === undefined) return null;
  if (typeof body === 'string') {
    if (body.length > MAX_JSON_BODY_BYTES) return null;
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  if (typeof body === 'object' && !Array.isArray(body)) {
    try {
      if (JSON.stringify(body).length > MAX_JSON_BODY_BYTES) return null;
      return body as Record<string, unknown>;
    } catch {
      return null;
    }
  }
  return null;
}

/** Validates Origin header on state-changing requests for CSRF defense-in-depth. */
export function isAllowedOrigin(
  headers: Record<string, string | string[] | undefined>,
  configuredSiteUrl?: string
): boolean {
  const originRaw = Array.isArray(headers.origin) ? headers.origin[0] : headers.origin;
  // Non-browser curl/server calls without Origin are allowed; browsers always attach Origin on cross-site POST
  if (!originRaw) return true;

  const hostRaw = Array.isArray(headers.host) ? headers.host[0] : headers.host;
  try {
    const originUrl = new URL(originRaw);
    if (hostRaw && originUrl.host === hostRaw) return true;
    if (configuredSiteUrl) {
      const allowedUrl = new URL(configuredSiteUrl);
      if (originUrl.origin === allowedUrl.origin) return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Ensures dynamic URLs only allow http/https protocols (blocks javascript:, data:, vbscript:). */
export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Strips CR/LF control chars to avoid email header injection. */
export function stripControlChars(input: string): string {
  return input.replace(/[\r\n\0]+/g, ' ').trim();
}
