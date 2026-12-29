/**
 * Official FIDO2 CTAP2 Authenticator Command Bytes & CTAPHID Transport Commands.
 * Reference: FIDO Alliance Client to Authenticator Protocol (CTAP2.0 / CTAP2.1).
 * Unknown command bytes are rejected explicitly — never sent to hardware.
 */

export const CTAP2_COMMANDS = {
  MAKE_CREDENTIAL: 0x01,
  GET_ASSERTION: 0x02,
  GET_INFO: 0x04,
  CLIENT_PIN: 0x06,
  RESET: 0x07,
  GET_NEXT_ASSERTION: 0x08,
  BIO_ENROLLMENT: 0x09,
  CREDENTIAL_MANAGEMENT: 0x0a,
  SELECTION: 0x0b,
} as const;

export type Ctap2CommandName = keyof typeof CTAP2_COMMANDS;

export const CTAPHID_COMMANDS = {
  MSG: 0x03, // CTAP1 / U2F
  INIT: 0x06, // Initialize channel & assign CID
  CBOR: 0x10, // Encapsulated CTAP2 CBOR message
  CANCEL: 0x11, // Cancel pending operation
  KEEPALIVE: 0x3b, // Async status heartbeat
} as const;

export type CtaphidCommandName = keyof typeof CTAPHID_COMMANDS;

export const CTAP2_STATUS_CODES = {
  OK: 0x00,
  INVALID_COMMAND: 0x01,
  INVALID_PARAMETER: 0x02,
  INVALID_LENGTH: 0x03,
  INVALID_SEQ: 0x04,
  TIMEOUT: 0x05,
  CHANNEL_BUSY: 0x06,
  INVALID_CHANNEL: 0x0b,
  CBOR_UNEXPECTED_TYPE: 0x11,
  INVALID_CBOR: 0x12,
  MISSING_PARAMETER: 0x14,
  LIMIT_EXCEEDED: 0x15,
  UNSUPPORTED_EXTENSION: 0x16,
  CREDENTIAL_EXCLUDED: 0x19,
  OPERATION_DENIED: 0x27,
  KEY_STORE_FULL: 0x28,
  USER_ACTION_TIMEOUT: 0x2f,
  NO_CREDENTIALS: 0x2e,
  PIN_INVALID: 0x31,
  PIN_BLOCKED: 0x32,
  PIN_AUTH_INVALID: 0x33,
  PIN_AUTH_BLOCKED: 0x34,
  PIN_REQUIRED: 0x36,
  REQUEST_TOO_LARGE: 0x39,
} as const;

const CTAP2_ALLOWED_SET = new Set<number>(Object.values(CTAP2_COMMANDS));
const CTAPHID_ALLOWED_SET = new Set<number>(Object.values(CTAPHID_COMMANDS));

export function isSupportedCtap2Command(byte: number): boolean {
  return CTAP2_ALLOWED_SET.has(byte);
}

export function isSupportedCtaphidCommand(byte: number): boolean {
  return CTAPHID_ALLOWED_SET.has(byte);
}
