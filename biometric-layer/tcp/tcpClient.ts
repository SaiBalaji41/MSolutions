import { EventEmitter } from 'node:events';
import net from 'node:net';
import { ZK_EVENT_FLAGS, ZK_TCP_OPCODES } from '../opcodes';
import {
  ZkStreamDecoder,
  decodeZkTime,
  encodeZkTcpPacket,
  encodeZkTime,
  makeCommKeyPayload,
  type ZkPacket,
} from './packetCodec';

export interface ZkTcpClientOptions {
  host: string;
  port?: number;
  commKey?: number;
  timeoutMs?: number;
}

interface PendingRequest {
  replyId: number;
  resolve: (pkt: ZkPacket & { checksumValid: boolean }) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

/**
 * Bidirectional ZKTeco / eSSL TCP Port 4370 Client.
 * Supports request/response op-codes AND real-time unsolicited event streaming.
 */
export class ZkTcpClient extends EventEmitter {
  private readonly host: string;
  private readonly port: number;
  private readonly commKey: number;
  private readonly timeoutMs: number;
  private socket: net.Socket | null = null;
  private readonly decoder = new ZkStreamDecoder();
  private sessionId = 0;
  private replyId = 0;
  private pending = new Map<number, PendingRequest>();

  constructor(options: ZkTcpClientOptions) {
    super();
    this.host = options.host;
    this.port = options.port ?? 4370;
    this.commKey = options.commKey ?? 0;
    this.timeoutMs = options.timeoutMs ?? 8000;
  }

  get isConnected(): boolean {
    return Boolean(this.socket && !this.socket.destroyed && this.sessionId > 0);
  }

  async connect(): Promise<void> {
    if (this.socket && !this.socket.destroyed) return;
    this.decoder.reset();
    this.sessionId = 0;
    this.replyId = 0;

    await new Promise<void>((resolve, reject) => {
      const sock = new net.Socket();
      this.socket = sock;
      const onError = (err: Error) => reject(err);
      sock.once('error', onError);

      sock.connect(this.port, this.host, () => {
        sock.removeListener('error', onError);
        sock.on('data', (chunk) => this.handleData(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        sock.on('error', (err) => this.emit('error', err));
        sock.on('close', () => {
          this.rejectAllPending(new Error('TCP connection closed'));
          this.sessionId = 0;
          this.emit('close');
        });
        resolve();
      });
    });

    const connectRes = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_CONNECT);
    this.sessionId = connectRes.sessionId;

    if (connectRes.commandId === ZK_TCP_OPCODES.CMD_ACK_UNAUTH) {
      const authPayload = makeCommKeyPayload(this.commKey, this.sessionId);
      const authRes = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_AUTH, authPayload);
      if (authRes.commandId !== ZK_TCP_OPCODES.CMD_ACK_OK) {
        await this.disconnect().catch(() => undefined);
        throw new Error('Authentication failed (invalid CommKey)');
      }
      return;
    }

    if (connectRes.commandId !== ZK_TCP_OPCODES.CMD_ACK_OK) {
      throw new Error(`Unexpected CMD_CONNECT reply opcode: ${connectRes.commandId}`);
    }
  }

  async disconnect(): Promise<void> {
    if (!this.socket || this.socket.destroyed) return;
    try {
      await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_EXIT);
    } catch {
      // ignore disconnect errors during teardown
    } finally {
      this.socket.destroy();
      this.socket = null;
      this.sessionId = 0;
    }
  }

  async sendRawOpcode(
    commandId: number,
    payload: Buffer = Buffer.alloc(0)
  ): Promise<ZkPacket & { checksumValid: boolean }> {
    const sock = this.socket;
    if (!sock || sock.destroyed) {
      throw new Error('Not connected to biometric terminal');
    }

    const currentReplyId = this.replyId;
    this.replyId = (this.replyId + 1) & 0xffff;
    const frame = encodeZkTcpPacket(commandId, this.sessionId, currentReplyId, payload);

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(currentReplyId);
        reject(new Error(`Timeout waiting for reply to opcode ${commandId} (replyId=${currentReplyId})`));
      }, this.timeoutMs);

      this.pending.set(currentReplyId, { replyId: currentReplyId, resolve, reject, timer });
      sock.write(frame, (err) => {
        if (err) {
          clearTimeout(timer);
          this.pending.delete(currentReplyId);
          reject(err);
        }
      });
    });
  }

  async getTime(): Promise<Date> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_GET_TIME);
    if (res.commandId !== ZK_TCP_OPCODES.CMD_ACK_OK) {
      throw new Error(`CMD_GET_TIME failed with opcode ${res.commandId}`);
    }
    return decodeZkTime(res.payload);
  }

  async setTime(date: Date): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_SET_TIME, encodeZkTime(date));
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async enableDevice(): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_ENABLEDEVICE);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async disableDevice(): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_DISABLEDEVICE);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async unlockDoor(durationSeconds = 5): Promise<boolean> {
    const payload = Buffer.alloc(4);
    payload.writeUInt32LE(Math.max(1, Math.min(60, Math.trunc(durationSeconds))), 0);
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_UNLOCK, payload);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async refreshData(): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_REFRESHDATA);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async startVerify(): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_STARTVERIFY);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async startEnroll(pin: string, fingerIndex = 0): Promise<boolean> {
    const payload = Buffer.alloc(26);
    payload.write(pin.slice(0, 23), 0, 'ascii');
    payload.writeUInt8(Math.max(0, Math.min(9, Math.trunc(fingerIndex))), 24);
    payload.writeUInt8(1, 25); // flag
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_STARTENROLL, payload);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async registerRealtimeEvents(flags: number = ZK_EVENT_FLAGS.EF_ALL): Promise<boolean> {
    const payload = Buffer.alloc(4);
    payload.writeUInt32LE(flags >>> 0, 0);
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_REG_EVENT, payload);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  async restart(): Promise<boolean> {
    const res = await this.sendRawOpcode(ZK_TCP_OPCODES.CMD_RESTART);
    return res.commandId === ZK_TCP_OPCODES.CMD_ACK_OK;
  }

  private handleData(chunk: Buffer): void {
    const packets = this.decoder.push(chunk);
    for (const pkt of packets) {
      if (!pkt.checksumValid) {
        this.emit('error', new Error(`Checksum mismatch on packet cmd=${pkt.commandId}`));
        continue;
      }

      const pending = this.pending.get(pkt.replyId);
      if (pending) {
        clearTimeout(pending.timer);
        this.pending.delete(pkt.replyId);
        pending.resolve(pkt);
      } else {
        // Unsolicited real-time biometric event (registered via CMD_REG_EVENT)
        this.emit('event', pkt);
      }
    }
  }

  private rejectAllPending(err: Error): void {
    for (const req of this.pending.values()) {
      clearTimeout(req.timer);
      req.reject(err);
    }
    this.pending.clear();
  }
}
