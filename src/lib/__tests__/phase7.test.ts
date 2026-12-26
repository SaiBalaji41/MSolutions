import { describe, expect, it } from 'vitest';
import { getPermissionsForRole, hasPermission } from '../../../api/_lib/rbac';
import {
  isAllowedOrigin,
  isSafeHttpUrl,
  safeCsvCell,
  safeParseJsonBody,
  sanitizeFilename,
  stripControlChars,
  validateUploadMetadata,
} from '../../../api/_lib/security';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../../../api/_lib/auth';

describe('RBAC permissions', () => {
  it('grants full access to SUPER_ADMIN', () => {
    expect(hasPermission('SUPER_ADMIN', 'admins:manage')).toBe(true);
    expect(hasPermission('SUPER_ADMIN', 'audit:read')).toBe(true);
    expect(getPermissionsForRole('SUPER_ADMIN').length).toBeGreaterThan(10);
  });

  it('restricts CONTENT_MANAGER from enquiries, admins, and audit logs', () => {
    expect(hasPermission('CONTENT_MANAGER', 'content:manage')).toBe(true);
    expect(hasPermission('CONTENT_MANAGER', 'enquiries:read')).toBe(false);
    expect(hasPermission('CONTENT_MANAGER', 'admins:manage')).toBe(false);
    expect(hasPermission('CONTENT_MANAGER', 'audit:read')).toBe(false);
  });

  it('restricts SALES_MANAGER from settings, content, and admins', () => {
    expect(hasPermission('SALES_MANAGER', 'enquiries:export')).toBe(true);
    expect(hasPermission('SALES_MANAGER', 'quotations:manage')).toBe(true);
    expect(hasPermission('SALES_MANAGER', 'settings:manage')).toBe(false);
    expect(hasPermission('SALES_MANAGER', 'content:manage')).toBe(false);
  });
});

describe('password hashing and signed session tokens', () => {
  it('hashes and verifies passwords with per-user salt', () => {
    const hash = hashPassword('Strong-Solar-Pass-2026!');
    expect(hash).not.toContain('Strong-Solar-Pass-2026!');
    expect(verifyPassword('Strong-Solar-Pass-2026!', hash)).toBe(true);
    expect(verifyPassword('wrong-password', hash)).toBe(false);
  });

  it('signs, verifies, and rejects tampered or expired tokens', () => {
    const secret = 'test-secret-key-at-least-24-characters';
    const valid = signSessionToken(
      {
        sub: 'u1',
        email: 'a@example.com',
        name: 'Admin',
        role: 'SUPER_ADMIN',
        exp: Math.floor(Date.now() / 1000) + 300,
      },
      secret
    );
    expect(verifySessionToken(valid, secret)?.sub).toBe('u1');
    expect(verifySessionToken(`${valid}x`, secret)).toBeNull();
    expect(verifySessionToken(valid, 'different-secret-key-at-least-24-chars')).toBeNull();

    const expired = signSessionToken(
      {
        sub: 'u1',
        email: 'a@example.com',
        name: 'Admin',
        role: 'SUPER_ADMIN',
        exp: Math.floor(Date.now() / 1000) - 10,
      },
      secret
    );
    expect(verifySessionToken(expired, secret)).toBeNull();
  });
});

describe('upload security and CSV formula protection', () => {
  it('blocks executable uploads and oversized files', () => {
    expect(
      validateUploadMetadata({
        fileName: 'shell.exe',
        mimeType: 'application/octet-stream',
        sizeBytes: 1024,
      }).ok
    ).toBe(false);

    expect(
      validateUploadMetadata({
        fileName: 'huge.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 25 * 1024 * 1024,
      }).ok
    ).toBe(false);

    const ok = validateUploadMetadata({
      fileName: '../../Solar Datasheet 2026.PDF',
      mimeType: 'application/pdf',
      sizeBytes: 250000,
    });
    expect(ok.ok).toBe(true);
    expect(ok.safeName).toBe('solar-datasheet-2026.pdf');
    expect(sanitizeFilename('../a/b/File!.JPG')).toBe('file-.jpg');
  });

  it('neutralizes CSV spreadsheet formula injection', () => {
    expect(safeCsvCell('=CMD|"/C calc"!A0')).toBe('"\'=CMD|""/C calc""!A0"');
    expect(safeCsvCell('Normal Name')).toBe('"Normal Name"');
  });

  it('enforces CSRF Origin checks, safe JSON parsing, URL protocol checks, and CRLF stripping', () => {
    expect(isAllowedOrigin({ origin: 'https://evil.example', host: 'msolutions.energy' })).toBe(false);
    expect(isAllowedOrigin({ origin: 'https://msolutions.energy', host: 'msolutions.energy' })).toBe(true);
    expect(isAllowedOrigin({ host: 'msolutions.energy' })).toBe(true);

    expect(safeParseJsonBody('{bad json')).toBeNull();
    expect(safeParseJsonBody('a'.repeat(40000))).toBeNull();
    expect(safeParseJsonBody('{"ok":true}')).toEqual({ ok: true });

    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>')).toBe(false);
    expect(isSafeHttpUrl('https://msolutions.energy')).toBe(true);

    expect(stripControlChars('Hello\r\nBcc: evil@example.com')).toBe('Hello Bcc: evil@example.com');
  });
});
