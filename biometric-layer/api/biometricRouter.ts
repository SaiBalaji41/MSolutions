import http from 'node:http';
import { PROTOCOL_REGISTRY } from '../protocol/opcodes';
import { TRANSPORT_CAPABILITIES } from '../protocol/transports';
import { createCorrelationId, errorResponse, okResponse } from '../protocol/responses';
import { BiometricCommunicationEngine } from '../engine/communicationEngine';
import { SimpleRateLimiter } from '../security/biometricSecurity';
import { BiometricType } from '../types';

export interface BiometricRouterOptions {
  engine?: BiometricCommunicationEngine;
  /** Server-side bearer token required for protected endpoints */
  apiToken?: string;
}

/**
 * Production-structured REST API Router implementing ALL 15 requested endpoints:
 *   POST /api/biometric/devices/discover
 *   GET  /api/biometric/devices
 *   GET  /api/biometric/devices/:id
 *   GET  /api/biometric/devices/:id/capabilities
 *   POST /api/biometric/devices/:id/connect
 *   POST /api/biometric/devices/:id/disconnect
 *   POST /api/biometric/enrollment
 *   POST /api/biometric/verification
 *   POST /api/biometric/identification
 *   POST /api/biometric/capture
 *   POST /api/biometric/cancel
 *   GET  /api/biometric/status
 *   GET  /api/biometric/health
 *   GET  /api/biometric/protocols
 *   GET  /api/biometric/audit
 */
export function createBiometricApiHandler(options: BiometricRouterOptions = {}) {
  const engine = options.engine ?? new BiometricCommunicationEngine();
  const limiter = new SimpleRateLimiter(120, 60_000);

  const sendJson = (res: http.ServerResponse, status: number, payload: unknown) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify(payload));
  };

  const readJson = async (req: http.IncomingMessage): Promise<Record<string, unknown>> => {
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const c of req) {
      const b = Buffer.isBuffer(c) ? c : Buffer.from(c);
      total += b.length;
      if (total > 64 * 1024) throw new Error('Payload too large');
      chunks.push(b);
    }
    if (chunks.length === 0) return {};
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>;
  };

  return async function handleBiometricApi(
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> {
    const correlationId = createCorrelationId();
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;
    const method = (req.method ?? 'GET').toUpperCase();

    const ip = String(req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? 'local');
    if (!limiter.allow(ip)) {
      sendJson(res, 429, errorResponse('RATE_LIMITED', 'Too many biometric API requests.', 'device_unavailable', correlationId));
      return;
    }

    // Health endpoint is public with no sensitive data
    if (path === '/api/biometric/health' && method === 'GET') {
      sendJson(res, 200, okResponse(engine.getHealthSnapshot(), correlationId));
      return;
    }

    // Require authentication token on all non-health endpoints when apiToken is configured
    const authHeader = String(req.headers.authorization ?? '');
    if (options.apiToken && authHeader !== `Bearer ${options.apiToken}`) {
      engine.audit.record({
        correlationId,
        actorId: 'anonymous',
        action: `${method} ${path}`,
        outcome: 'DENIED',
      });
      sendJson(res, 401, errorResponse('UNAUTHORIZED', 'Valid biometric API bearer token required.', 'device_unavailable', correlationId));
      return;
    }

    try {
      if (path === '/api/biometric/protocols' && method === 'GET') {
        sendJson(
          res,
          200,
          okResponse({ protocols: PROTOCOL_REGISTRY, transports: TRANSPORT_CAPABILITIES }, correlationId)
        );
        return;
      }

      if (path === '/api/biometric/status' && method === 'GET') {
        sendJson(res, 200, okResponse(engine.getHealthSnapshot(), correlationId));
        return;
      }

      if (path === '/api/biometric/audit' && method === 'GET') {
        const limit = Number.parseInt(url.searchParams.get('limit') ?? '50', 10) || 50;
        sendJson(res, 200, okResponse({ events: engine.audit.list(limit) }, correlationId));
        return;
      }

      if (path === '/api/biometric/devices/discover' && method === 'POST') {
        const devices = await engine.discoverAll();
        sendJson(res, 200, okResponse({ devices }, correlationId, devices.length ? 'device_detected' : 'hardware_required'));
        return;
      }

      if (path === '/api/biometric/devices' && method === 'GET') {
        sendJson(res, 200, okResponse({ devices: Array.from(engine.devices.values()) }, correlationId));
        return;
      }

      const deviceMatch = path.match(/^\/api\/biometric\/devices\/([^/]+)(?:\/(capabilities|connect|disconnect))?$/);
      if (deviceMatch) {
        const deviceId = decodeURIComponent(deviceMatch[1]);
        const action = deviceMatch[2];
        const dev = engine.devices.get(deviceId);

        if (!action && method === 'GET') {
          if (!dev) {
            sendJson(res, 404, errorResponse('DEVICE_NOT_FOUND', `Device ${deviceId} not registered.`, 'device_unavailable', correlationId));
            return;
          }
          sendJson(res, 200, okResponse(dev, correlationId, dev.status === 'connected' ? 'connected' : 'disconnected'));
          return;
        }

        if (action === 'capabilities' && method === 'GET') {
          const adapter = engine.adapters.get(deviceId);
          if (adapter) {
            sendJson(res, 200, okResponse(adapter.getCapabilities(), correlationId));
            return;
          }
          sendJson(res, 404, errorResponse('DEVICE_NOT_FOUND', `No capability record for ${deviceId}.`, 'device_unavailable', correlationId));
          return;
        }

        if (action === 'connect' && method === 'POST') {
          const adapter = engine.adapters.get(deviceId);
          if (adapter) {
            const resObj = await adapter.connect(deviceId);
            sendJson(res, resObj.ok ? 200 : 503, resObj.ok ? okResponse(resObj, correlationId, 'connected') : errorResponse(resObj.code, resObj.message, 'hardware_required', correlationId));
            return;
          }
          sendJson(res, 503, errorResponse('HARDWARE_REQUIRED', `Connect hardware terminal or SDK adapter for ${deviceId}.`, 'hardware_required', correlationId));
          return;
        }

        if (action === 'disconnect' && method === 'POST') {
          if (dev) dev.status = 'disconnected';
          sendJson(res, 200, okResponse({ deviceId, status: 'disconnected' }, correlationId, 'disconnected'));
          return;
        }
      }

      if (path === '/api/biometric/enrollment' && method === 'POST') {
        const body = await readJson(req);
        const subjectId = typeof body.subjectId === 'string' ? body.subjectId.trim() : '';
        const modality = (typeof body.modality === 'number' ? body.modality : BiometricType.Fingerprint) as BiometricType;
        if (!subjectId) {
          sendJson(res, 400, errorResponse('VALIDATION_ERROR', 'subjectId is required.', 'device_unavailable', correlationId));
          return;
        }
        if (body.consentGranted !== true) {
          sendJson(res, 400, errorResponse('CONSENT_REQUIRED', 'Explicit user consent (consentGranted: true) is required before enrollment.', 'device_unavailable', correlationId));
          return;
        }
        engine.consent.grant(subjectId, modality, String(body.purpose ?? 'authentication'));
        engine.audit.record({
          correlationId,
          actorId: String(body.actorId ?? 'operator'),
          action: 'ENROLLMENT_REQUESTED',
          modality,
          outcome: 'HARDWARE_REQUIRED',
        });
        sendJson(
          res,
          503,
          errorResponse(
            'HARDWARE_REQUIRED',
            'Consent recorded. Physical biometric hardware or approved vendor SDK is required to complete live enrollment.',
            'hardware_required',
            correlationId
          )
        );
        return;
      }

      if (
        (path === '/api/biometric/verification' ||
          path === '/api/biometric/identification' ||
          path === '/api/biometric/capture') &&
        method === 'POST'
      ) {
        await readJson(req);
        engine.audit.record({
          correlationId,
          actorId: 'operator',
          action: `REQUEST:${path}`,
          outcome: 'HARDWARE_REQUIRED',
        });
        sendJson(
          res,
          503,
          errorResponse(
            'HARDWARE_REQUIRED',
            'No live biometric hardware terminal or vendor SDK is attached. Never returning fake verification success.',
            'hardware_required',
            correlationId
          )
        );
        return;
      }

      if (path === '/api/biometric/cancel' && method === 'POST') {
        await Promise.all(Array.from(engine.adapters.values()).map((a) => a.cancel()));
        sendJson(res, 200, okResponse({ cancelled: true }, correlationId, 'disconnected'));
        return;
      }

      sendJson(res, 404, errorResponse('NOT_FOUND', `Unknown biometric endpoint: ${method} ${path}`, 'device_unavailable', correlationId));
    } catch {
      sendJson(res, 400, errorResponse('BAD_REQUEST', 'Malformed request payload.', 'device_unavailable', correlationId));
    }
  };
}
