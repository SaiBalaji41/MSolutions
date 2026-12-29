import http from 'node:http';
import { EventEmitter } from 'node:events';
import { buildAdmsCommandLine } from '../opcodes';
import {
  buildAdmsHandshakeOptions,
  parseAttLogPayload,
  parseDeviceCmdAck,
  parseOperLogPayload,
} from './protocol';
import {
  BiometricType,
  type AttendanceRecord,
  type BiometricTemplate,
  type BiometricUser,
  type CommandResult,
  type DeviceCommand,
  type DeviceInfo,
  type OperationLogEntry,
} from '../types';

export interface BiometricStore {
  upsertDevice(info: DeviceInfo): void;
  getDevice(sn: string): DeviceInfo | undefined;
  listDevices(): DeviceInfo[];
  saveAttendance(records: AttendanceRecord[]): void;
  saveUsers(deviceSn: string, users: BiometricUser[]): void;
  saveTemplates(deviceSn: string, templates: BiometricTemplate[]): void;
  saveOperationLogs(logs: OperationLogEntry[]): void;
  saveCommandResult(result: CommandResult): void;
}

export class InMemoryBiometricStore implements BiometricStore {
  readonly devices = new Map<string, DeviceInfo>();
  readonly attendance: AttendanceRecord[] = [];
  readonly users = new Map<string, BiometricUser>();
  readonly templates: Array<BiometricTemplate & { deviceSn: string }> = [];
  readonly operationLogs: OperationLogEntry[] = [];
  readonly commandResults: CommandResult[] = [];

  upsertDevice(info: DeviceInfo): void {
    this.devices.set(info.sn, info);
  }
  getDevice(sn: string): DeviceInfo | undefined {
    return this.devices.get(sn);
  }
  listDevices(): DeviceInfo[] {
    return Array.from(this.devices.values());
  }
  saveAttendance(records: AttendanceRecord[]): void {
    this.attendance.push(...records);
  }
  saveUsers(_deviceSn: string, users: BiometricUser[]): void {
    for (const u of users) this.users.set(u.pin, u);
  }
  saveTemplates(deviceSn: string, templates: BiometricTemplate[]): void {
    for (const t of templates) this.templates.push({ ...t, deviceSn });
  }
  saveOperationLogs(logs: OperationLogEntry[]): void {
    this.operationLogs.push(...logs);
  }
  saveCommandResult(result: CommandResult): void {
    this.commandResults.push(result);
  }
}

export interface AdmsServerOptions {
  port?: number;
  host?: string;
  /** Optional allowlist of authorized device serial numbers */
  allowedSerials?: string[];
  store?: BiometricStore;
  maxBodyBytes?: number;
}

/**
 * Bidirectional ZKTeco / eSSL ADMS (iClock) HTTP Push Server.
 * Endpoints:
 *   GET  /iclock/cdata       -> Handshake & push options
 *   POST /iclock/cdata       -> Ingest ATTLOG / OPERLOG / USERINFO / BIODATA / FP / FACE / PALM
 *   GET  /iclock/getrequest  -> Deliver queued C:<ID>:<OPCODE> commands to device
 *   POST|GET /iclock/devicecmd -> Record execution ACK & update command lifecycle
 *   POST /iclock/querydata   -> Receive async DATA QUERY responses
 *   GET  /health             -> Readiness check (no sensitive templates leaked)
 */
export class AdmsPushServer extends EventEmitter {
  readonly store: BiometricStore;
  private readonly allowedSerials?: Set<string>;
  private readonly maxBodyBytes: number;
  private nextCommandId = 1;
  private readonly queues = new Map<string, DeviceCommand[]>();
  private readonly inFlight = new Map<number, DeviceCommand>();
  private server: http.Server | null = null;

  constructor(options: AdmsServerOptions = {}) {
    super();
    this.store = options.store ?? new InMemoryBiometricStore();
    this.allowedSerials = options.allowedSerials ? new Set(options.allowedSerials) : undefined;
    this.maxBodyBytes = options.maxBodyBytes ?? 2 * 1024 * 1024;
  }

  /** Queues a bidirectional server->device opcode command for delivery on next /iclock/getrequest poll. */
  enqueueCommand(
    deviceSn: string,
    opcode: string,
    params?: Record<string, string | number | boolean | undefined>,
    separator: '\t' | ',' = '\t'
  ): DeviceCommand {
    const id = this.nextCommandId++;
    const cmd: DeviceCommand = {
      id,
      deviceSn,
      opcode,
      payload: buildAdmsCommandLine(id, opcode, params, separator),
      status: 'QUEUED',
      attempts: 0,
      createdAt: new Date().toISOString(),
    };
    const list = this.queues.get(deviceSn) ?? [];
    list.push(cmd);
    this.queues.set(deviceSn, list);
    this.emit('command:queued', cmd);
    return cmd;
  }

  getPendingCount(deviceSn: string): number {
    return (this.queues.get(deviceSn) ?? []).filter((c) => c.status === 'QUEUED').length;
  }

  getCommandById(cmdId: number): DeviceCommand | undefined {
    const active = this.inFlight.get(cmdId);
    if (active) return active;
    for (const q of this.queues.values()) {
      const found = q.find((c) => c.id === cmdId);
      if (found) return found;
    }
    return undefined;
  }

  async start(port = 8081, host = '127.0.0.1'): Promise<{ port: number; host: string }> {
    if (this.server) {
      const addr = this.server.address();
      if (addr && typeof addr !== 'string') return { port: addr.port, host };
    }

    const srv = http.createServer((req, res) => {
      this.handleRequest(req, res).catch(() => {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('ERROR');
        }
      });
    });

    this.server = srv;
    await new Promise<void>((resolve, reject) => {
      srv.once('error', reject);
      srv.listen(port, host, () => resolve());
    });

    const addr = srv.address();
    const boundPort = addr && typeof addr !== 'string' ? addr.port : port;
    return { port: boundPort, host };
  }

  async stop(): Promise<void> {
    const srv = this.server;
    if (!srv) return;
    this.server = null;
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }

  private async readBody(req: http.IncomingMessage): Promise<string> {
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const chunk of req) {
      const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += b.length;
      if (total > this.maxBodyBytes) {
        throw new Error('Payload exceeds maxBodyBytes');
      }
      chunks.push(b);
    }
    return Buffer.concat(chunks).toString('utf8');
  }

  private touchDevice(sn: string): void {
    const existing = this.store.getDevice(sn);
    this.store.upsertDevice({
      sn,
      protocol: 'adms-http',
      supportedBioTypes: existing?.supportedBioTypes ?? [
        BiometricType.Fingerprint,
        BiometricType.Face,
        BiometricType.VisibleLightFace,
        BiometricType.PalmPrint,
        BiometricType.PalmVein,
        BiometricType.FingerVein,
        BiometricType.Iris,
        BiometricType.CardRfid,
        BiometricType.PinPassword,
      ],
      lastSeenAt: new Date().toISOString(),
      model: existing?.model,
      firmware: existing?.firmware,
    });
  }

  private async handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const reqUrl = new URL(req.url ?? '/', 'http://localhost');
    const path = reqUrl.pathname.replace(/\.aspx$/i, '');
    const sn = reqUrl.searchParams.get('SN')?.trim() || '';

    if (path === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(
        JSON.stringify({
          ok: true,
          protocol: 'adms-http',
          registeredDevices: this.store.listDevices().length,
          inFlightCommands: this.inFlight.size,
        })
      );
      return;
    }

    if (!path.startsWith('/iclock/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('NOT FOUND');
      return;
    }

    if (!sn) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('MISSING SN');
      return;
    }

    if (this.allowedSerials && !this.allowedSerials.has(sn)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('UNAUTHORIZED DEVICE');
      return;
    }

    this.touchDevice(sn);

    // 1. Handshake & data upload: /iclock/cdata
    if (path === '/iclock/cdata') {
      if (req.method === 'GET') {
        const body = buildAdmsHandshakeOptions(sn);
        this.emit('device:handshake', sn);
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(body);
        return;
      }

      if (req.method === 'POST') {
        const table = (reqUrl.searchParams.get('table') ?? '').toUpperCase();
        const rawBody = await this.readBody(req);
        if (table === 'ATTLOG') {
          const records = parseAttLogPayload(sn, rawBody);
          this.store.saveAttendance(records);
          this.emit('attendance', records);
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(`OK: ${records.length}`);
          return;
        }

        const bundle = parseOperLogPayload(sn, rawBody);
        if (bundle.users.length > 0) {
          this.store.saveUsers(sn, bundle.users);
          this.emit('users', { deviceSn: sn, users: bundle.users });
        }
        if (bundle.templates.length > 0) {
          this.store.saveTemplates(sn, bundle.templates);
          this.emit('templates', { deviceSn: sn, templates: bundle.templates });
        }
        if (bundle.operationLogs.length > 0) {
          this.store.saveOperationLogs(bundle.operationLogs);
          this.emit('operlog', bundle.operationLogs);
        }

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`OK: ${bundle.users.length + bundle.templates.length + bundle.operationLogs.length}`);
        return;
      }
    }

    // 2. Server -> Device command pull: /iclock/getrequest
    if (path === '/iclock/getrequest' && req.method === 'GET') {
      const queue = this.queues.get(sn) ?? [];
      const next = queue.find((c) => c.status === 'QUEUED');
      if (!next) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('OK');
        return;
      }

      next.status = 'SENT';
      next.attempts += 1;
      next.sentAt = new Date().toISOString();
      this.inFlight.set(next.id, next);
      this.emit('command:sent', next);

      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(next.payload);
      return;
    }

    // 3. Device -> Server command acknowledgment: /iclock/devicecmd
    if (path === '/iclock/devicecmd') {
      const rawBody = req.method === 'POST' ? await this.readBody(req) : '';
      const qParams: Record<string, string | undefined> = {
        ID: reqUrl.searchParams.get('ID') ?? undefined,
        Return: reqUrl.searchParams.get('Return') ?? undefined,
        CMD: reqUrl.searchParams.get('CMD') ?? undefined,
      };
      const acks = parseDeviceCmdAck(sn, rawBody, qParams);
      for (const ack of acks) {
        const cmd = this.inFlight.get(ack.commandId) ?? this.getCommandById(ack.commandId);
        if (cmd) {
          cmd.status = ack.ok ? 'SUCCEEDED' : 'FAILED';
          cmd.returnCode = ack.returnCode;
          cmd.completedAt = ack.timestamp;
          cmd.rawAck = ack.raw;
          this.inFlight.delete(ack.commandId);
        }
        this.store.saveCommandResult(ack);
        this.emit('command:ack', ack);
      }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK');
      return;
    }

    // 4. Async query replies: /iclock/querydata
    if (path === '/iclock/querydata' && req.method === 'POST') {
      const rawBody = await this.readBody(req);
      const bundle = parseOperLogPayload(sn, rawBody);
      if (bundle.users.length > 0) this.store.saveUsers(sn, bundle.users);
      if (bundle.templates.length > 0) this.store.saveTemplates(sn, bundle.templates);
      this.emit('querydata', { deviceSn: sn, ...bundle });
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('OK');
      return;
    }

    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('METHOD NOT ALLOWED');
  }
}
