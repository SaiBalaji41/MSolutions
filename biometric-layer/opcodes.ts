/**
 * Canonical op-code registry for:
 *  1. ZKTeco / eSSL TCP Port 4370 Binary Protocol (pyzk / ZKProtocol)
 *  2. ZKTeco / eSSL ADMS / iClock HTTP Push Protocol commands
 */

export const ZK_TCP_OPCODES = {
  // Session & device state
  CMD_CONNECT: 1000,
  CMD_EXIT: 1001,
  CMD_ENABLEDEVICE: 1002,
  CMD_DISABLEDEVICE: 1003,
  CMD_RESTART: 1004,
  CMD_POWEROFF: 1005,
  CMD_SLEEP: 1006,
  CMD_RESUME: 1007,
  CMD_TESTVOICE: 1017,
  CMD_REFRESHDATA: 1013,
  CMD_REFRESHOPTION: 1014,
  CMD_AUTH: 1102,

  // Data read / write
  CMD_USER_WRQ: 8,
  CMD_USERTEMP_RRQ: 9,
  CMD_USERTEMP_WRQ: 10,
  CMD_OPTIONS_RRQ: 11,
  CMD_OPTIONS_WRQ: 12,
  CMD_ATTLOG_RRQ: 13,
  CMD_CLEAR_DATA: 14,
  CMD_CLEAR_ATTLOG: 15,
  CMD_DELETE_USER: 18,
  CMD_DELETE_USERTEMP: 19,
  CMD_CLEAR_ADMIN: 20,

  // Door / verification / enrollment control
  CMD_UNLOCK: 31,
  CMD_STARTVERIFY: 60,
  CMD_STARTENROLL: 61,
  CMD_CANCELCAPTURE: 62,

  // Clock synchronization
  CMD_GET_TIME: 201,
  CMD_SET_TIME: 202,

  // Real-time event subscription
  CMD_REG_EVENT: 500,

  // Large payload transfer framing
  CMD_PREPARE_DATA: 1500,
  CMD_DATA: 1501,
  CMD_FREE_DATA: 1502,

  // Device -> Client acknowledgments
  CMD_ACK_OK: 2000,
  CMD_ACK_ERROR: 2001,
  CMD_ACK_DATA: 2002,
  CMD_ACK_UNAUTH: 2003,
  CMD_ACK_REPEAT: 2004,
  CMD_ACK_UNKNOWN: 0xffff,
} as const;

export type ZkTcpOpcodeName = keyof typeof ZK_TCP_OPCODES;
export type ZkTcpOpcodeValue = (typeof ZK_TCP_OPCODES)[ZkTcpOpcodeName];

/** Real-time event bitmask flags passed to CMD_REG_EVENT (500). */
export const ZK_EVENT_FLAGS = {
  EF_ATTLOG: 1,
  EF_FINGER: 1 << 1,
  EF_ENROLLUSER: 1 << 2,
  EF_ENROLLFINGER: 1 << 3,
  EF_BUTTON: 1 << 4,
  EF_UNLOCK: 1 << 5,
  EF_VERIFY: 1 << 7,
  EF_FPFTR: 1 << 8,
  EF_ALARM: 1 << 9,
  EF_ALL: 0xffff,
} as const;

export const ADMS_OPCODES = {
  DATA_UPDATE_USERINFO: 'DATA UPDATE USERINFO',
  DATA_UPDATE_FINGERTMP: 'DATA UPDATE FINGERTMP',
  DATA_UPDATE_FACE: 'DATA UPDATE FACE',
  DATA_UPDATE_BIODATA: 'DATA UPDATE BIODATA',
  DATA_UPDATE_USERPIC: 'DATA UPDATE USERPIC',
  DATA_DELETE_USERINFO: 'DATA DELETE USERINFO',
  DATA_DELETE_BIODATA: 'DATA DELETE BIODATA',
  DATA_QUERY_ATTLOG: 'DATA QUERY ATTLOG',
  DATA_QUERY_USERINFO: 'DATA QUERY USERINFO',
  DATA_QUERY_BIODATA: 'DATA QUERY BIODATA',
  ENROLL_FP: 'ENROLL_FP',
  ENROLL_BIO: 'ENROLL_BIO',
  ENROLL_MF: 'ENROLL_MF',
  SET_OPTION: 'SET OPTION',
  INFO: 'INFO',
  CHECK: 'CHECK',
  REBOOT: 'REBOOT',
  RESTORE: 'RESTORE',
  CLEAR_LOG: 'CLEAR LOG',
  CLEAR_DATA: 'CLEAR DATA',
  CONTROL_DEVICE: 'CONTROL DEVICE',
} as const;

export type AdmsOpcodeName = keyof typeof ADMS_OPCODES;
export type AdmsOpcodeValue = (typeof ADMS_OPCODES)[AdmsOpcodeName];

export interface OpcodeMetadata {
  code: number | string;
  name: string;
  protocol: 'zk-tcp-4370' | 'adms-http';
  direction: 'client->device' | 'device->client' | 'bidirectional';
  description: string;
}

const TCP_REVERSE_MAP = new Map<number, ZkTcpOpcodeName>(
  (Object.entries(ZK_TCP_OPCODES) as Array<[ZkTcpOpcodeName, number]>).map(([k, v]) => [v, k])
);

const TCP_DESCRIPTIONS: Partial<Record<ZkTcpOpcodeName, string>> = {
  CMD_CONNECT: 'Open TCP session; device assigns Session ID',
  CMD_EXIT: 'Close active TCP session gracefully',
  CMD_ENABLEDEVICE: 'Resume normal terminal scanning mode',
  CMD_DISABLEDEVICE: 'Temporarily lock UI/sensors during sync',
  CMD_RESTART: 'Reboot terminal remotely',
  CMD_POWEROFF: 'Power down terminal remotely',
  CMD_AUTH: 'Authenticate session with hashed CommKey',
  CMD_USER_WRQ: 'Upload user record to terminal',
  CMD_USERTEMP_RRQ: 'Read biometric template from terminal',
  CMD_USERTEMP_WRQ: 'Write biometric template to terminal',
  CMD_OPTIONS_RRQ: 'Read device configuration parameter',
  CMD_OPTIONS_WRQ: 'Write device configuration parameter',
  CMD_ATTLOG_RRQ: 'Read attendance punch logs from terminal',
  CMD_CLEAR_DATA: 'Clear all user/template/log data (destructive)',
  CMD_CLEAR_ATTLOG: 'Clear attendance logs (destructive)',
  CMD_DELETE_USER: 'Delete user record by UID',
  CMD_DELETE_USERTEMP: 'Delete specific biometric template',
  CMD_UNLOCK: 'Trigger door relay unlock for N seconds',
  CMD_STARTVERIFY: 'Enter live verification scanning mode',
  CMD_STARTENROLL: 'Enter enrollment capture mode for user/finger',
  CMD_GET_TIME: 'Read terminal internal clock',
  CMD_SET_TIME: 'Synchronize terminal internal clock',
  CMD_REG_EVENT: 'Subscribe to real-time push events',
  CMD_REFRESHDATA: 'Reload cached DB tables in terminal firmware',
  CMD_ACK_OK: 'Command succeeded',
  CMD_ACK_ERROR: 'Command failed on device',
  CMD_ACK_DATA: 'Data payload follows',
  CMD_ACK_UNAUTH: 'CommKey authentication required',
};

export function getTcpOpcodeName(code: number): ZkTcpOpcodeName | 'UNKNOWN' {
  return TCP_REVERSE_MAP.get(code) ?? 'UNKNOWN';
}

export function getOpcodeMetadata(code: number): OpcodeMetadata {
  const name = getTcpOpcodeName(code);
  const isAck = code >= 2000 && code <= 2004;
  return {
    code,
    name,
    protocol: 'zk-tcp-4370',
    direction: isAck ? 'device->client' : 'client->device',
    description:
      name !== 'UNKNOWN'
        ? (TCP_DESCRIPTIONS[name] ?? `ZKTeco TCP command ${name}`)
        : `Unregistered opcode ${code}`,
  };
}

/**
 * Formats a server-to-device ADMS command line sent via /iclock/getrequest:
 * `C:<CmdID>:<OPCODE> [params]`
 */
export function buildAdmsCommandLine(
  cmdId: number,
  opcode: string,
  params?: Record<string, string | number | boolean | undefined>,
  separator: '\t' | ',' = '\t'
): string {
  const cleanOpcode = opcode.trim();
  if (!params || Object.keys(params).length === 0) {
    return `C:${cmdId}:${cleanOpcode}`;
  }
  const encodedParams = Object.entries(params)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${String(v).replace(/[\r\n\t]/g, ' ')}`)
    .join(separator);

  return encodedParams ? `C:${cmdId}:${cleanOpcode} ${encodedParams}` : `C:${cmdId}:${cleanOpcode}`;
}

/** Decodes ZKTeco/ADMS return codes from /iclock/devicecmd. */
export function describeAdmsReturnCode(code: number): string {
  if (code >= 0) return 'Success';
  switch (code) {
    case -1:
      return 'Command failed or invalid parameter';
    case -2:
      return 'Insufficient device memory / storage';
    case -3:
      return 'Device busy executing another task';
    case -9:
      return 'User or template not found';
    case -10:
      return 'Unsupported command or firmware capability';
    case -1001:
      return 'Invalid enrollment index';
    default:
      return `Device error code ${code}`;
  }
}
