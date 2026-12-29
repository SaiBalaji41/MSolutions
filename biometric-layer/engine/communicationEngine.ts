import { EventEmitter } from 'node:events';
import {
  createAllModalityAdapters,
  type DiscoveredBiometricDevice,
  type IBiometricModalityAdapter,
} from '../adapters/modalityAdapters';
import { validateProtocolCommand } from '../protocol/validators';
import type { SupportedProtocolId } from '../protocol/opcodes';
import {
  BiometricAuditLogger,
  BiometricConsentManager,
  ReplayNonceCache,
  redactBiometricLogObject,
} from '../security/biometricSecurity';

export interface EngineSession {
  id: string;
  deviceId: string;
  actorId: string;
  createdAt: number;
  expiresAt: number;
}

export interface ManagedDeviceState {
  id: string;
  protocol: SupportedProtocolId;
  status: 'detected' | 'connecting' | 'connected' | 'disconnected' | 'unavailable';
  lastHealthCheck?: string;
  retryCount: number;
  error?: string;
}

/**
 * Dedicated Bidirectional Communication Engine.
 * Provides:
 *  - Serialized per-device command dispatching (prevents command collisions)
 *  - Timeout & bounded exponential retry manager
 *  - Connection / session lifecycle manager with expiry
 *  - Device health monitor & event emitter
 *  - Privacy-preserving structured logging (redacts biometric secrets automatically)
 */
export class BiometricCommunicationEngine extends EventEmitter {
  readonly adapters = new Map<string, IBiometricModalityAdapter>();
  readonly devices = new Map<string, ManagedDeviceState>();
  readonly sessions = new Map<string, EngineSession>();
  readonly audit = new BiometricAuditLogger();
  readonly consent = new BiometricConsentManager();
  readonly replayCache = new ReplayNonceCache();

  private readonly deviceLocks = new Map<string, Promise<unknown>>();
  private readonly sessionTtlMs: number;
  private readonly defaultTimeoutMs: number;
  private readonly maxRetries: number;

  constructor(options?: {
    sessionTtlMs?: number;
    defaultTimeoutMs?: number;
    maxRetries?: number;
    adapters?: IBiometricModalityAdapter[];
  }) {
    super();
    this.sessionTtlMs = options?.sessionTtlMs ?? 30 * 60 * 1000;
    this.defaultTimeoutMs = options?.defaultTimeoutMs ?? 5000;
    this.maxRetries = options?.maxRetries ?? 2;

    for (const adapter of options?.adapters ?? createAllModalityAdapters()) {
      this.adapters.set(adapter.id, adapter);
    }
  }

  async initializeAll(): Promise<void> {
    await Promise.all(Array.from(this.adapters.values()).map((a) => a.initialize()));
  }

  async discoverAll(): Promise<DiscoveredBiometricDevice[]> {
    const results = await Promise.all(
      Array.from(this.adapters.values()).map((a) => a.discoverDevices())
    );
    const flat = results.flat();
    for (const d of flat) {
      if (!this.devices.has(d.id)) {
        this.devices.set(d.id, {
          id: d.id,
          protocol: (d.protocol as SupportedProtocolId) || 'adms-http',
          status: d.status,
          retryCount: 0,
        });
      }
    }
    this.emit('discovery', flat);
    return flat;
  }

  registerDevice(id: string, protocol: SupportedProtocolId): ManagedDeviceState {
    const state: ManagedDeviceState = {
      id,
      protocol,
      status: 'detected',
      retryCount: 0,
    };
    this.devices.set(id, state);
    this.emit('device:registered', state);
    return state;
  }

  createSession(deviceId: string, actorId: string): EngineSession {
    const now = Date.now();
    const session: EngineSession = {
      id: `sess_${now}_${Math.random().toString(16).slice(2, 10)}`,
      deviceId,
      actorId,
      createdAt: now,
      expiresAt: now + this.sessionTtlMs,
    };
    this.sessions.set(session.id, session);
    return session;
  }

  getActiveSession(sessionId: string): EngineSession | null {
    const sess = this.sessions.get(sessionId);
    if (!sess) return null;
    if (Date.now() > sess.expiresAt) {
      this.sessions.delete(sessionId);
      return null;
    }
    return sess;
  }

  /**
   * Serializes commands per deviceId to eliminate wire collisions, validates protocol opcode,
   * enforces timeout, and retries transient errors with bounded exponential backoff.
   */
  async dispatchCommand<T>(params: {
    deviceId: string;
    protocol: SupportedProtocolId;
    opcode: string | number;
    actorId: string;
    correlationId: string;
    timeoutMs?: number;
    retries?: number;
    execute: () => Promise<T>;
  }): Promise<T> {
    const validation = validateProtocolCommand(params.protocol, params.opcode);
    if (!validation.ok) {
      this.audit.record({
        correlationId: params.correlationId,
        actorId: params.actorId,
        action: `COMMAND_REJECTED:${String(params.opcode)}`,
        deviceId: params.deviceId,
        outcome: 'DENIED',
      });
      throw new Error(validation.error);
    }

    const prevLock = this.deviceLocks.get(params.deviceId) ?? Promise.resolve();
    const runTask = async (): Promise<T> => {
      const timeoutMs = params.timeoutMs ?? this.defaultTimeoutMs;
      const maxAttempts = 1 + (params.retries ?? this.maxRetries);
      let lastErr: unknown;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const result = await this.withTimeout(params.execute(), timeoutMs);
          this.emit('log', redactBiometricLogObject({
            level: 'info',
            correlationId: params.correlationId,
            deviceId: params.deviceId,
            protocol: params.protocol,
            opcode: params.opcode,
            attempt,
          }));
          this.audit.record({
            correlationId: params.correlationId,
            actorId: params.actorId,
            action: `COMMAND_OK:${String(params.opcode)}`,
            deviceId: params.deviceId,
            outcome: 'SUCCESS',
            meta: { attempt },
          });
          return result;
        } catch (err) {
          lastErr = err;
          if (attempt < maxAttempts) {
            const dev = this.devices.get(params.deviceId);
            if (dev) dev.retryCount += 1;
            await new Promise((r) => setTimeout(r, 20 * Math.pow(2, attempt - 1)));
          }
        }
      }

      this.audit.record({
        correlationId: params.correlationId,
        actorId: params.actorId,
        action: `COMMAND_FAILED:${String(params.opcode)}`,
        deviceId: params.deviceId,
        outcome: 'FAILED',
      });
      throw lastErr instanceof Error ? lastErr : new Error('Command execution failed');
    };

    const nextPromise = prevLock.catch(() => undefined).then(runTask);
    this.deviceLocks.set(params.deviceId, nextPromise);
    try {
      return await nextPromise;
    } finally {
      if (this.deviceLocks.get(params.deviceId) === nextPromise) {
        this.deviceLocks.delete(params.deviceId);
      }
    }
  }

  getHealthSnapshot() {
    const adapterStatuses = Array.from(this.adapters.values()).map((a) => ({
      id: a.id,
      label: a.label,
      modality: a.modality,
      capabilities: a.getCapabilities(),
      health: a.getHealth(),
    }));
    const operationalCount = adapterStatuses.filter((a) => a.capabilities.operational).length;
    return {
      ok: true,
      totalAdapters: adapterStatuses.length,
      operationalAdapters: operationalCount,
      registeredDevices: this.devices.size,
      activeSessions: Array.from(this.sessions.values()).filter((s) => Date.now() <= s.expiresAt).length,
      adapters: adapterStatuses,
    };
  }

  async destroyAll(): Promise<void> {
    this.sessions.clear();
    await Promise.all(Array.from(this.adapters.values()).map((a) => a.destroy()));
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Command timed out after ${timeoutMs}ms`)), timeoutMs);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
