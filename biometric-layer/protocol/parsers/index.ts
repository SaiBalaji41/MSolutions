import { describeIso7816StatusWord, isSupportedIso7816Ins } from '../opcodes/iso7816';
import { isSupportedCtaphidCommand } from '../opcodes/ctap2';

/** Encodes a short-length ISO/IEC 7816-4 Command APDU. Rejects unknown INS bytes. */
export function encodeApduCommand(input: {
  cla: number;
  ins: number;
  p1: number;
  p2: number;
  data?: Buffer;
  le?: number;
}): Buffer {
  if (!isSupportedIso7816Ins(input.ins)) {
    throw new Error(`Unsupported ISO 7816 INS byte: 0x${input.ins.toString(16).toUpperCase()}`);
  }
  const data = input.data ?? Buffer.alloc(0);
  if (data.length > 255) {
    throw new Error('Extended APDU (>255 bytes) requires explicit length encoding.');
  }
  const parts: number[] = [input.cla & 0xff, input.ins & 0xff, input.p1 & 0xff, input.p2 & 0xff];
  if (data.length > 0) {
    parts.push(data.length & 0xff, ...data);
  }
  if (input.le !== undefined) {
    parts.push(input.le & 0xff);
  }
  return Buffer.from(parts);
}

/** Parses an ISO/IEC 7816-4 Response APDU into data + SW1/SW2 status word. */
export function decodeApduResponse(raw: Buffer): {
  data: Buffer;
  sw1: number;
  sw2: number;
  sw: number;
  ok: boolean;
  message: string;
} {
  if (raw.length < 2) {
    throw new Error(`Malformed APDU response: expected >= 2 bytes, got ${raw.length}`);
  }
  const sw1 = raw[raw.length - 2];
  const sw2 = raw[raw.length - 1];
  const sw = (sw1 << 8) | sw2;
  return {
    data: Buffer.from(raw.subarray(0, raw.length - 2)),
    sw1,
    sw2,
    sw,
    ok: sw === 0x9000,
    message: describeIso7816StatusWord(sw),
  };
}

/**
 * Encodes an initial 64-byte CTAPHID USB frame (CID + CMD|0x80 + BCNTH + BCNTL + DATA[57]).
 */
export function encodeCtaphidInitFrame(cid: number, cmd: number, payload: Buffer): Buffer {
  if (!isSupportedCtaphidCommand(cmd)) {
    throw new Error(`Unsupported CTAPHID command: 0x${cmd.toString(16).toUpperCase()}`);
  }
  if (payload.length > 57) {
    throw new Error('Single CTAPHID init frame holds at most 57 bytes; use continuation frames for larger payloads.');
  }
  const frame = Buffer.alloc(64, 0);
  frame.writeUInt32BE(cid >>> 0, 0);
  frame.writeUInt8((cmd & 0x7f) | 0x80, 4);
  frame.writeUInt16BE(payload.length, 5);
  payload.copy(frame, 7);
  return frame;
}

/** Decodes a 64-byte CTAPHID initial frame. */
export function decodeCtaphidInitFrame(frame: Buffer): {
  cid: number;
  cmd: number;
  byteCount: number;
  data: Buffer;
} {
  if (frame.length !== 64) {
    throw new Error(`Invalid CTAPHID frame length: expected 64 bytes, got ${frame.length}`);
  }
  const cmdByte = frame.readUInt8(4);
  if ((cmdByte & 0x80) === 0) {
    throw new Error('Expected CTAPHID initial frame (MSB must be 1).');
  }
  const cmd = cmdByte & 0x7f;
  const byteCount = frame.readUInt16BE(5);
  const take = Math.min(byteCount, 57);
  return {
    cid: frame.readUInt32BE(0),
    cmd,
    byteCount,
    data: Buffer.from(frame.subarray(7, 7 + take)),
  };
}

/**
 * Lightweight ISO/IEC 19785 CBEFF metadata envelope validator (never exposes raw biometric payload).
 */
export interface CbeffMetadataEnvelope {
  patronHeaderVersion: string;
  biometricTypeCode: number;
  formatOwner: number;
  formatType: number;
  qualityScore?: number;
  createdAt: string;
}

export function validateCbeffEnvelope(env: CbeffMetadataEnvelope): { ok: boolean; error?: string } {
  if (!env.patronHeaderVersion) return { ok: false, error: 'Missing CBEFF patronHeaderVersion.' };
  if (!Number.isInteger(env.biometricTypeCode) || env.biometricTypeCode < 0) {
    return { ok: false, error: 'Invalid CBEFF biometricTypeCode.' };
  }
  if (!Number.isInteger(env.formatOwner) || env.formatOwner <= 0) {
    return { ok: false, error: 'Invalid CBEFF formatOwner identifier.' };
  }
  if (
    env.qualityScore !== undefined &&
    (!Number.isFinite(env.qualityScore) || env.qualityScore < 0 || env.qualityScore > 100)
  ) {
    return { ok: false, error: 'CBEFF qualityScore must be between 0 and 100.' };
  }
  return { ok: true };
}
