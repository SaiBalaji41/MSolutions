/**
 * ZKTeco / eSSL TCP Port 4370 Binary Packet Codec.
 * Implements exact 16-bit ones'-complement checksum, TCP framing header,
 * CommKey challenge hashing (CMD_AUTH), and chunked stream deframing.
 */

export const ZK_TCP_MAGIC_HEADER = Buffer.from([0x50, 0x50, 0x82, 0x7d]);
export const ZK_HEADER_SIZE = 8; // commandId(2) + checksum(2) + sessionId(2) + replyId(2)
export const ZK_TCP_PREFIX_SIZE = 8; // magic(4) + payloadLength(4)

export interface ZkPacket {
  commandId: number;
  checksum: number;
  sessionId: number;
  replyId: number;
  payload: Buffer;
}

/**
 * Computes the ZKTeco 16-bit modified RFC 1071 ones'-complement checksum.
 * Caller passes the 8-byte command header (with bytes 2..3 zeroed) + payload.
 */
export function calculateZkChecksum(bytes: Buffer): number {
  let sum = 0;
  const len = bytes.length;
  let i = 0;

  while (i + 1 < len) {
    sum += bytes.readUInt16LE(i);
    i += 2;
  }

  // Pad odd trailing byte as low byte of 16-bit little-endian word
  if (i < len) {
    sum += bytes[i];
  }

  // Fold upper carry bits into lower 16 bits
  while (sum >>> 16) {
    sum = (sum & 0xffff) + (sum >>> 16);
  }

  return ~sum & 0xffff;
}

/** Encodes a ZKTeco command + payload into a framed TCP packet. */
export function encodeZkTcpPacket(
  commandId: number,
  sessionId: number,
  replyId: number,
  payload: Buffer = Buffer.alloc(0)
): Buffer {
  const inner = Buffer.alloc(ZK_HEADER_SIZE + payload.length);
  inner.writeUInt16LE(commandId & 0xffff, 0);
  inner.writeUInt16LE(0, 2); // checksum placeholder
  inner.writeUInt16LE(sessionId & 0xffff, 4);
  inner.writeUInt16LE(replyId & 0xffff, 6);
  if (payload.length > 0) {
    payload.copy(inner, ZK_HEADER_SIZE);
  }

  const checksum = calculateZkChecksum(inner);
  inner.writeUInt16LE(checksum, 2);

  const frame = Buffer.alloc(ZK_TCP_PREFIX_SIZE + inner.length);
  ZK_TCP_MAGIC_HEADER.copy(frame, 0);
  frame.writeUInt32LE(inner.length, 4);
  inner.copy(frame, ZK_TCP_PREFIX_SIZE);
  return frame;
}

/** Decodes a single un-prefixed inner packet (8-byte header + payload) and verifies checksum. */
export function decodeZkInnerPacket(inner: Buffer): ZkPacket & { checksumValid: boolean } {
  if (inner.length < ZK_HEADER_SIZE) {
    throw new Error(`Invalid ZKTeco packet: expected >= ${ZK_HEADER_SIZE} bytes, got ${inner.length}`);
  }
  const commandId = inner.readUInt16LE(0);
  const checksum = inner.readUInt16LE(2);
  const sessionId = inner.readUInt16LE(4);
  const replyId = inner.readUInt16LE(6);
  const payload = inner.subarray(ZK_HEADER_SIZE);

  const checkCopy = Buffer.from(inner);
  checkCopy.writeUInt16LE(0, 2);
  const expected = calculateZkChecksum(checkCopy);

  return {
    commandId,
    checksum,
    sessionId,
    replyId,
    payload: Buffer.from(payload),
    checksumValid: checksum === expected,
  };
}

/**
 * Stateful TCP stream deframer handling partial/coalesced ZKTeco TCP frames.
 */
export class ZkStreamDecoder {
  private buffer: Buffer = Buffer.alloc(0);

  push(chunk: Buffer): Array<ZkPacket & { checksumValid: boolean }> {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    const packets: Array<ZkPacket & { checksumValid: boolean }> = [];

    while (this.buffer.length >= ZK_TCP_PREFIX_SIZE) {
      const magicIdx = this.buffer.indexOf(ZK_TCP_MAGIC_HEADER);
      if (magicIdx === -1) {
        // Keep trailing 3 bytes in case magic header spans chunk boundary
        this.buffer = this.buffer.subarray(Math.max(0, this.buffer.length - 3));
        break;
      }
      if (magicIdx > 0) {
        this.buffer = this.buffer.subarray(magicIdx);
      }
      if (this.buffer.length < ZK_TCP_PREFIX_SIZE) break;

      const innerLength = this.buffer.readUInt32LE(4);
      const totalFrameSize = ZK_TCP_PREFIX_SIZE + innerLength;
      if (innerLength < ZK_HEADER_SIZE || innerLength > 10 * 1024 * 1024) {
        // Corrupt length — skip past magic and resynchronize
        this.buffer = this.buffer.subarray(ZK_TCP_MAGIC_HEADER.length);
        continue;
      }
      if (this.buffer.length < totalFrameSize) break;

      const inner = this.buffer.subarray(ZK_TCP_PREFIX_SIZE, totalFrameSize);
      packets.push(decodeZkInnerPacket(inner));
      this.buffer = this.buffer.subarray(totalFrameSize);
    }

    return packets;
  }

  reset(): void {
    this.buffer = Buffer.alloc(0);
  }
}

/**
 * Standard ZKTeco CommKey obfuscation for CMD_AUTH (1102) payload.
 */
export function makeCommKeyPayload(commKey: number, sessionId: number, ticks = 50): Buffer {
  let k = 0;
  for (let i = 0; i < 32; i++) {
    if ((commKey & (1 << i)) !== 0) {
      k = (k << 1) | 1;
    } else {
      k = k << 1;
    }
  }
  k = (k + sessionId) >>> 0;

  const buf = Buffer.alloc(4);
  buf.writeUInt32LE(k, 0);

  // XOR with "ZKSO" signature
  buf[0] ^= 0x5a; // 'Z'
  buf[1] ^= 0x4b; // 'K'
  buf[2] ^= 0x53; // 'S'
  buf[3] ^= 0x4f; // 'O'

  // Swap 16-bit halves
  const lo = buf.readUInt16LE(0);
  const hi = buf.readUInt16LE(2);
  buf.writeUInt16LE(hi, 0);
  buf.writeUInt16LE(lo, 2);

  // Mix tick byte
  const b = ticks & 0xff;
  buf[0] ^= b;
  buf[1] ^= b;
  buf[2] = b;
  buf[3] ^= b;

  return buf;
}

/** Encodes a JS Date into ZKTeco packed 32-bit timestamp (used by CMD_SET_TIME). */
export function encodeZkTime(date: Date): Buffer {
  const year = date.getUTCFullYear() - 2000;
  const month = date.getUTCMonth(); // 0..11
  const day = date.getUTCDate() - 1; // 0..30
  const hour = date.getUTCHours();
  const minute = date.getUTCMinutes();
  const second = date.getUTCSeconds();

  const packed =
    ((year * 12 + month) * 31 + day) * 86400 + (hour * 60 + minute) * 60 + second;

  const buf = Buffer.alloc(4);
  buf.writeUInt32LE(packed >>> 0, 0);
  return buf;
}

/** Decodes ZKTeco packed 32-bit timestamp (used by CMD_GET_TIME) to UTC Date. */
export function decodeZkTime(buf: Buffer): Date {
  if (buf.length < 4) {
    throw new Error('Invalid ZKTeco time buffer: expected >= 4 bytes');
  }
  let t = buf.readUInt32LE(0);
  const second = t % 60;
  t = Math.floor(t / 60);
  const minute = t % 60;
  t = Math.floor(t / 60);
  const hour = t % 24;
  t = Math.floor(t / 24);
  const day = (t % 31) + 1;
  t = Math.floor(t / 31);
  const month = t % 12;
  const year = Math.floor(t / 12) + 2000;

  return new Date(Date.UTC(year, month, day, hour, minute, second));
}
