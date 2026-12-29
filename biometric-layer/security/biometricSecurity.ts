import crypto from 'node:crypto';
import type { BiometricType } from '../types';

export interface EncryptedTemplateEnvelope {
  algorithm: 'aes-256-gcm';
  keyVersion: string;
  ivBase64: string;
  authTagBase64: string;
  ciphertextBase64: string;
}

export interface ConsentRecord {
  id: string;
  subjectId: string;
  modality: BiometricType;
  purpose: string;
  policyVersion: string;
  grantedAt: string;
  withdrawnAt?: string;
}

export interface PrivacyAuditEvent {
  id: string;
  correlationId: string;
  actorId: string;
  action: string;
  deviceId?: string;
  modality?: BiometricType;
  outcome: 'SUCCESS' | 'DENIED' | 'FAILED' | 'HARDWARE_REQUIRED';
  timestamp: string;
  meta?: Record<string, string | number | boolean>;
}

const REDACTED_KEYS = new Set([
  'templatedata',
  'rawimage',
  'image',
  'fingerprint',
  'audiobuffer',
  'voice',
  'password',
  'passwd',
  'pin',
  'secret',
  'token',
  'sessionsecret',
  'commkey',
  'privatekey',
]);

/** Strips raw biometric payloads, templates, images, audio, and secrets before logging. */
export function redactBiometricLogObject(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (typeof input !== 'object') return input;
  if (Array.isArray(input)) return input.map(redactBiometricLogObject);

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      out[k] = redactBiometricLogObject(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

/** Derives a 32-byte AES-256 key from hex/base64 env material or throws explicitly. */
export function parseEncryptionKey(rawKey: string): Buffer {
  const trimmed = rawKey.trim();
  const buf = /^[0-9a-fA-F]{64}$/.test(trimmed)
    ? Buffer.from(trimmed, 'hex')
    : Buffer.from(trimmed, 'base64');
  if (buf.length !== 32) {
    throw new Error('BIOMETRIC_ENCRYPTION_KEY must decode to exactly 32 bytes (256 bits).');
  }
  return buf;
}

/** Encrypts a biometric template at rest using AES-256-GCM with unique random 12-byte IV. */
export function encryptBiometricTemplate(
  plaintextTemplate: string,
  key32: Buffer,
  keyVersion = 'v1'
): EncryptedTemplateEnvelope {
  if (key32.length !== 32) throw new Error('Expected 32-byte key for AES-256-GCM.');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key32, iv);
  const encrypted = Buffer.concat([cipher.update(plaintextTemplate, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    algorithm: 'aes-256-gcm',
    keyVersion,
    ivBase64: iv.toString('base64'),
    authTagBase64: authTag.toString('base64'),
    ciphertextBase64: encrypted.toString('base64'),
  };
}

/** Decrypts an AES-256-GCM biometric template envelope; throws if tampered. */
export function decryptBiometricTemplate(
  envelope: EncryptedTemplateEnvelope,
  key32: Buffer
): string {
  if (key32.length !== 32) throw new Error('Expected 32-byte key for AES-256-GCM.');
  const iv = Buffer.from(envelope.ivBase64, 'base64');
  const authTag = Buffer.from(envelope.authTagBase64, 'base64');
  const ciphertext = Buffer.from(envelope.ciphertextBase64, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key32, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plain.toString('utf8');
}

/** Replay protection nonce cache with TTL expiration. */
export class ReplayNonceCache {
  private readonly seen = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(ttlMs = 5 * 60 * 1000) {
    this.ttlMs = ttlMs;
  }

  /** Returns true if nonce is fresh and recorded; false if replayed. */
  consume(nonce: string): boolean {
    const now = Date.now();
    for (const [k, exp] of this.seen.entries()) {
      if (now > exp) this.seen.delete(k);
    }
    const clean = nonce.trim();
    if (!clean || this.seen.has(clean)) return false;
    this.seen.set(clean, now + this.ttlMs);
    return true;
  }
}

/** Consent & secure revocation manager aligned with DPDP Act 2023 principles. */
export class BiometricConsentManager {
  private readonly records = new Map<string, ConsentRecord>();

  grant(subjectId: string, modality: BiometricType, purpose: string, policyVersion = '1.0'): ConsentRecord {
    const id = `consent_${crypto.randomBytes(6).toString('hex')}`;
    const record: ConsentRecord = {
      id,
      subjectId,
      modality,
      purpose,
      policyVersion,
      grantedAt: new Date().toISOString(),
    };
    this.records.set(`${subjectId}:${modality}`, record);
    return record;
  }

  hasActiveConsent(subjectId: string, modality: BiometricType): boolean {
    const rec = this.records.get(`${subjectId}:${modality}`);
    return Boolean(rec && !rec.withdrawnAt);
  }

  withdraw(subjectId: string, modality: BiometricType): ConsentRecord | null {
    const rec = this.records.get(`${subjectId}:${modality}`);
    if (!rec) return null;
    rec.withdrawnAt = new Date().toISOString();
    return rec;
  }
}

/** Sliding-window in-memory rate limiter (swap for Redis in multi-instance production). */
export class SimpleRateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = 60, windowMs = 60_000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  allow(key: string): boolean {
    const now = Date.now();
    const cur = this.hits.get(key);
    if (!cur || now > cur.resetAt) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }
    cur.count += 1;
    return cur.count <= this.maxRequests;
  }
}

/** Privacy-preserving audit trail (redacts sensitive metadata automatically). */
export class BiometricAuditLogger {
  private readonly events: PrivacyAuditEvent[] = [];

  record(event: Omit<PrivacyAuditEvent, 'id' | 'timestamp'>): PrivacyAuditEvent {
    const entry: PrivacyAuditEvent = {
      ...event,
      id: `aud_${crypto.randomBytes(6).toString('hex')}`,
      timestamp: new Date().toISOString(),
      meta: event.meta
        ? (redactBiometricLogObject(event.meta) as Record<string, string | number | boolean>)
        : undefined,
    };
    this.events.unshift(entry);
    if (this.events.length > 500) this.events.length = 500;
    return entry;
  }

  list(limit = 100): PrivacyAuditEvent[] {
    return this.events.slice(0, Math.max(1, Math.min(500, limit)));
  }
}
