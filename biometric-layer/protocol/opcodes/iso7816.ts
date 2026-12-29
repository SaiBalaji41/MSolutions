/**
 * Official ISO/IEC 7816-4 Smart Card APDU Instructions & Status Words (SW1 SW2).
 */

export const ISO7816_INS = {
  VERIFY: 0x20,
  GET_CHALLENGE: 0x84,
  SELECT: 0xa4,
  READ_BINARY: 0xb0,
  READ_RECORD: 0xb2,
} as const;

export const ISO7816_STATUS_WORDS: Readonly<Record<number, string>> = {
  0x9000: 'Success (normal processing)',
  0x6700: 'Wrong length (Lc or Le)',
  0x6982: 'Security status not satisfied',
  0x6a82: 'File or application not found',
  0x6d00: 'Instruction code (INS) not supported or invalid',
  0x6e00: 'Class (CLA) not supported',
};

const INS_ALLOWED_SET = new Set<number>(Object.values(ISO7816_INS));

export function isSupportedIso7816Ins(ins: number): boolean {
  return INS_ALLOWED_SET.has(ins);
}

export function describeIso7816StatusWord(sw: number): string {
  return ISO7816_STATUS_WORDS[sw] ?? `ISO 7816 status word 0x${sw.toString(16).toUpperCase().padStart(4, '0')}`;
}
