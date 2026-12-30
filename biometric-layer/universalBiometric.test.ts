import http from 'node:http';
import crypto from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BiometricCommunicationEngine,
  BiometricConsentManager,
  BiometricType,
  CTAP2_COMMANDS,
  CTAPHID_COMMANDS,
  ISO7816_INS,
  PROTOCOL_REGISTRY,
  ReplayNonceCache,
  SimpleRateLimiter,
  ZK_TCP_OPCODES,
  createAllModalityAdapters,
  createBiometricApiHandler,
  decodeApduResponse,
  decodeCtaphidInitFrame,
  decryptBiometricTemplate,
  encodeApduCommand,
  encodeCtaphidInitFrame,
  encryptBiometricTemplate,
  parseEncryptionKey,
  redactBiometricLogObject,
  validateCbeffEnvelope,
  validateProtocolCommand,
} from './index';

describe('Universal Biometric Layer — 9 Modality Adapters & Capability Honesty', () => {
  it('implements common BioAPI-inspired contract across all 9 modalities with honest capability flags', async () => {
    const adapters = createAllModalityAdapters();
    expect(adapters).toHaveLength(10);

    for (const adapter of adapters) {
      await adapter.initialize();
      const status = adapter.getStatus();
      expect(status.initialized).toBe(true);
      const caps = adapter.getCapabilities();
      // In Node test environment without physical hardware/WebAuthn, none falsely claim operational
      expect(caps.operational).toBe(false);
      expect(caps.blockerReason).toBeTruthy();

      const deniedConsent = await adapter.enroll('EMP-1', { consentGranted: false });
      expect(deniedConsent.ok).toBe(false);
      expect(deniedConsent.code).toBe('CONSENT_REQUIRED');

      const verifyRes = await adapter.verify('EMP-1');
      expect(verifyRes.ok).toBe(false);
      expect(['HARDWARE_REQUIRED', 'SDK_REQUIRED']).toContain(verifyRes.code);

      const cancelRes = await adapter.cancel();
      expect(cancelRes.code).toBe('CANCELLED');
      await adapter.destroy();
    }
  });
});

describe('Universal Biometric Layer — CTAP2, CTAPHID, ISO 7816-4 APDU & CBEFF Codecs', () => {
  it('validates official protocol opcodes and explicitly rejects unknown commands', () => {
    expect(validateProtocolCommand('fido2-ctap2', CTAP2_COMMANDS.GET_INFO).ok).toBe(true);
    expect(validateProtocolCommand('fido2-ctap2', CTAP2_COMMANDS.BIO_ENROLLMENT).ok).toBe(true);
    expect(validateProtocolCommand('fido2-ctap2', 0xff).ok).toBe(false);

    expect(validateProtocolCommand('ctaphid', CTAPHID_COMMANDS.INIT).ok).toBe(true);
    expect(validateProtocolCommand('ctaphid', 0x77).ok).toBe(false);

    expect(validateProtocolCommand('iso-7816-apdu', ISO7816_INS.SELECT).ok).toBe(true);
    expect(validateProtocolCommand('iso-7816-apdu', 0xfe).ok).toBe(false);

    expect(validateProtocolCommand('zk-tcp-4370', ZK_TCP_OPCODES.CMD_CONNECT).ok).toBe(true);
    expect(validateProtocolCommand('zk-tcp-4370', 99999).ok).toBe(false);
  });

  it('encodes & decodes 64-byte CTAPHID INIT frame cleanly', () => {
    const nonce = Buffer.from([1, 2, 3, 4, 5, 6, 7, 8]);
    const frame = encodeCtaphidInitFrame(0xffffffff, CTAPHID_COMMANDS.INIT, nonce);
    expect(frame).toHaveLength(64);
    const decoded = decodeCtaphidInitFrame(frame);
    expect(decoded.cid).toBe(0xffffffff);
    expect(decoded.cmd).toBe(CTAPHID_COMMANDS.INIT);
    expect(decoded.data.equals(nonce)).toBe(true);
  });

  it('encodes ISO 7816-4 SELECT APDU and parses SW1/SW2 responses', () => {
    const apdu = encodeApduCommand({
      cla: 0x00,
      ins: ISO7816_INS.SELECT,
      p1: 0x04,
      p2: 0x00,
      data: Buffer.from([0xa0, 0x00, 0x00, 0x00]),
    });
    expect(apdu[1]).toBe(0xa4);

    const ok = decodeApduResponse(Buffer.from([0xde, 0xad, 0x90, 0x00]));
    expect(ok.ok).toBe(true);
    expect(ok.sw).toBe(0x9000);

    const notFound = decodeApduResponse(Buffer.from([0x6a, 0x82]));
    expect(notFound.ok).toBe(false);
    expect(notFound.message).toMatch(/not found/i);

    expect(() =>
      encodeApduCommand({ cla: 0x00, ins: 0xfe, p1: 0, p2: 0 })
    ).toThrow(/Unsupported ISO 7816 INS/i);
  });

  it('validates CBEFF metadata envelopes', () => {
    expect(
      validateCbeffEnvelope({
        patronHeaderVersion: '1.0',
        biometricTypeCode: BiometricType.Fingerprint,
        formatOwner: 0x0101,
        formatType: 1,
        qualityScore: 88,
        createdAt: new Date().toISOString(),
      }).ok
    ).toBe(true);

    expect(
      validateCbeffEnvelope({
        patronHeaderVersion: '1.0',
        biometricTypeCode: BiometricType.Iris,
        formatOwner: 1,
        formatType: 1,
        qualityScore: 150,
        createdAt: new Date().toISOString(),
      }).ok
    ).toBe(false);
  });
});

describe('Universal Biometric Layer — Security, Encryption & Privacy Controls', () => {
  it('encrypts & decrypts templates via AES-256-GCM and rejects tampering', () => {
    const rawKey = crypto.randomBytes(32).toString('hex');
    const key = parseEncryptionKey(rawKey);
    const enc = encryptBiometricTemplate('sensitive-template-bytes', key, 'v2');
    expect(enc.algorithm).toBe('aes-256-gcm');
    expect(enc.ciphertextBase64).not.toContain('sensitive-template-bytes');
    expect(decryptBiometricTemplate(enc, key)).toBe('sensitive-template-bytes');

    const tampered = { ...enc, ciphertextBase64: Buffer.from('corrupt').toString('base64') };
    expect(() => decryptBiometricTemplate(tampered, key)).toThrow();
  });

  it('enforces replay nonce cache, consent withdrawal, rate limiting & log redaction', () => {
    const cache = new ReplayNonceCache(10_000);
    expect(cache.consume('nonce-1')).toBe(true);
    expect(cache.consume('nonce-1')).toBe(false); // replay blocked

    const consent = new BiometricConsentManager();
    consent.grant('EMP-9', BiometricType.Face, 'access-control');
    expect(consent.hasActiveConsent('EMP-9', BiometricType.Face)).toBe(true);
    consent.withdraw('EMP-9', BiometricType.Face);
    expect(consent.hasActiveConsent('EMP-9', BiometricType.Face)).toBe(false);

    const limiter = new SimpleRateLimiter(2, 60_000);
    expect(limiter.allow('ip')).toBe(true);
    expect(limiter.allow('ip')).toBe(true);
    expect(limiter.allow('ip')).toBe(false);

    const safe = redactBiometricLogObject({
      pin: '101',
      templateData: 'SECRET',
      rawImage: 'BASE64',
      status: 'ok',
    }) as Record<string, unknown>;
    expect(safe.pin).toBe('[REDACTED]');
    expect(safe.templateData).toBe('[REDACTED]');
    expect(safe.rawImage).toBe('[REDACTED]');
    expect(safe.status).toBe('ok');
  });
});

describe('Universal Biometric Layer — Bidirectional Communication Engine', () => {
  it('serializes concurrent commands, retries transient errors, enforces timeout & rejects unknown opcodes', async () => {
    const engine = new BiometricCommunicationEngine({ maxRetries: 2, defaultTimeoutMs: 500 });
    engine.registerDevice('DEV-1', 'zk-tcp-4370');

    // Concurrent commands serialized in strict order
    const order: string[] = [];
    const p1 = engine.dispatchCommand({
      deviceId: 'DEV-1',
      protocol: 'zk-tcp-4370',
      opcode: ZK_TCP_OPCODES.CMD_GET_TIME,
      actorId: 'admin',
      correlationId: 'c1',
      execute: async () => {
        order.push('start-1');
        await new Promise((r) => setTimeout(r, 30));
        order.push('end-1');
        return 'ok-1';
      },
    });
    const p2 = engine.dispatchCommand({
      deviceId: 'DEV-1',
      protocol: 'zk-tcp-4370',
      opcode: ZK_TCP_OPCODES.CMD_UNLOCK,
      actorId: 'admin',
      correlationId: 'c2',
      execute: async () => {
        order.push('start-2');
        order.push('end-2');
        return 'ok-2';
      },
    });
    await Promise.all([p1, p2]);
    expect(order).toEqual(['start-1', 'end-1', 'start-2', 'end-2']);

    // Retry transient failure succeeds on attempt 2
    let tries = 0;
    const retryRes = await engine.dispatchCommand({
      deviceId: 'DEV-1',
      protocol: 'zk-tcp-4370',
      opcode: ZK_TCP_OPCODES.CMD_REFRESHDATA,
      actorId: 'admin',
      correlationId: 'c3',
      execute: async () => {
        tries += 1;
        if (tries < 2) throw new Error('transient');
        return 'recovered';
      },
    });
    expect(retryRes).toBe('recovered');
    expect(tries).toBe(2);

    // Timeout enforcement
    await expect(
      engine.dispatchCommand({
        deviceId: 'DEV-1',
        protocol: 'zk-tcp-4370',
        opcode: ZK_TCP_OPCODES.CMD_GET_TIME,
        actorId: 'admin',
        correlationId: 'c4',
        timeoutMs: 25,
        retries: 0,
        execute: () => new Promise((r) => setTimeout(() => r('late'), 200)),
      })
    ).rejects.toThrow(/timed out/i);

    // Unknown opcode rejected immediately
    await expect(
      engine.dispatchCommand({
        deviceId: 'DEV-1',
        protocol: 'zk-tcp-4370',
        opcode: 54321,
        actorId: 'admin',
        correlationId: 'c5',
        execute: async () => 'never',
      })
    ).rejects.toThrow(/Unregistered or unsupported/i);

    // Session lifecycle
    const sess = engine.createSession('DEV-1', 'admin');
    expect(engine.getActiveSession(sess.id)?.actorId).toBe('admin');
  });
});

describe('Universal Biometric Layer — 15 REST API Endpoints & Auth', () => {
  let srv: http.Server | null = null;

  afterEach(async () => {
    if (srv) {
      await new Promise<void>((r) => srv!.close(() => r()));
      srv = null;
    }
  });

  it('enforces bearer auth, correlation IDs, consent gating, and honest HARDWARE_REQUIRED states', async () => {
    const engine = new BiometricCommunicationEngine();
    engine.registerDevice('DEV-X', 'adms-http');
    const handler = createBiometricApiHandler({ engine, apiToken: 'test-token-123' });
    srv = http.createServer((req, res) => void handler(req, res));
    await new Promise<void>((r) => srv!.listen(0, '127.0.0.1', () => r()));
    const addr = srv.address();
    const port = addr && typeof addr !== 'string' ? addr.port : 0;
    const base = `http://127.0.0.1:${port}`;
    const authHeaders = { Authorization: 'Bearer test-token-123', 'Content-Type': 'application/json' };

    // Public health succeeds without auth
    const health = await fetch(`${base}/api/biometric/health`);
    expect(health.status).toBe(200);
    const healthJson = (await health.json()) as { correlationId: string; data: { totalAdapters: number } };
    expect(healthJson.correlationId).toMatch(/^bio_/);
    expect(healthJson.data.totalAdapters).toBe(10);

    // Protected route rejects missing token -> 401
    expect((await fetch(`${base}/api/biometric/devices`)).status).toBe(401);

    // Authorized routes succeed
    const protos = (await (await fetch(`${base}/api/biometric/protocols`, { headers: authHeaders })).json()) as {
      data: { protocols: unknown[] };
    };
    expect(protos.data.protocols.length).toBe(PROTOCOL_REGISTRY.length);

    expect((await fetch(`${base}/api/biometric/devices`, { headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/devices/DEV-X`, { headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/devices/adapter-fingerprint/capabilities`, { headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/devices/discover`, { method: 'POST', headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/status`, { headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/audit`, { headers: authHeaders })).status).toBe(200);

    // Enrollment rejects missing consent -> 400
    const noConsent = await fetch(`${base}/api/biometric/enrollment`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ subjectId: 'EMP-1', consentGranted: false }),
    });
    expect(noConsent.status).toBe(400);

    // Verification & Enrollment return honest 503 HARDWARE_REQUIRED (never fake auth!)
    const verify = await fetch(`${base}/api/biometric/verification`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ subjectId: 'EMP-1' }),
    });
    expect(verify.status).toBe(503);

    const enroll = await fetch(`${base}/api/biometric/enrollment`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ subjectId: 'EMP-1', consentGranted: true }),
    });
    expect(enroll.status).toBe(503);

    expect((await fetch(`${base}/api/biometric/cancel`, { method: 'POST', headers: authHeaders })).status).toBe(200);
    expect((await fetch(`${base}/api/biometric/devices/DEV-X/disconnect`, { method: 'POST', headers: authHeaders })).status).toBe(200);
  });
});
