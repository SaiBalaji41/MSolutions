import { ZK_TCP_OPCODES, isSupportedCtap2Command, isSupportedCtaphidCommand, isSupportedIso7816Ins } from '../opcodes';
import type { SupportedProtocolId } from '../opcodes';

const TCP_OPCODE_SET = new Set<number>(Object.values(ZK_TCP_OPCODES));

export function validateProtocolCommand(
  protocol: SupportedProtocolId,
  opcode: string | number
): { ok: boolean; error?: string } {
  if (protocol === 'zk-tcp-4370') {
    if (typeof opcode !== 'number' || !TCP_OPCODE_SET.has(opcode)) {
      return { ok: false, error: `Unregistered or unsupported ZK TCP 4370 opcode: ${String(opcode)}` };
    }
    return { ok: true };
  }
  if (protocol === 'fido2-ctap2') {
    if (typeof opcode !== 'number' || !isSupportedCtap2Command(opcode)) {
      return { ok: false, error: `Unsupported CTAP2 command byte: ${String(opcode)}` };
    }
    return { ok: true };
  }
  if (protocol === 'ctaphid') {
    if (typeof opcode !== 'number' || !isSupportedCtaphidCommand(opcode)) {
      return { ok: false, error: `Unsupported CTAPHID command byte: ${String(opcode)}` };
    }
    return { ok: true };
  }
  if (protocol === 'iso-7816-apdu') {
    if (typeof opcode !== 'number' || !isSupportedIso7816Ins(opcode)) {
      return { ok: false, error: `Unsupported ISO 7816-4 INS byte: ${String(opcode)}` };
    }
    return { ok: true };
  }
  if (protocol === 'adms-http') {
    if (typeof opcode !== 'string' || opcode.trim().length === 0) {
      return { ok: false, error: 'ADMS command opcode must be a non-empty string.' };
    }
    return { ok: true };
  }
  return { ok: false, error: `Unknown protocol: ${String(protocol)}` };
}
