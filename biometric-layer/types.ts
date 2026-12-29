/**
 * Unified domain types for the vendor-agnostic Biometric Integration Layer.
 * Covers all common physical & multi-modal biometric types across ZKTeco/eSSL
 * ADMS HTTP Push, TCP Port 4370 binary protocol, and extensible adapters.
 */

export enum BiometricType {
  General = 0,
  Fingerprint = 1,
  Face = 2,
  Voice = 3,
  Iris = 4,
  Retina = 5,
  PalmPrint = 6,
  FingerVein = 7,
  PalmVein = 8,
  VisibleLightFace = 9,
  PalmMulti = 10,
  CardRfid = 101,
  PinPassword = 102,
}

export const BIOMETRIC_TYPE_LABELS: Readonly<Record<BiometricType, string>> = {
  [BiometricType.General]: 'General / Unknown',
  [BiometricType.Fingerprint]: 'Fingerprint',
  [BiometricType.Face]: 'Face (Infrared / Standard)',
  [BiometricType.Voice]: 'Voice',
  [BiometricType.Iris]: 'Iris',
  [BiometricType.Retina]: 'Retina',
  [BiometricType.PalmPrint]: 'Palm Print',
  [BiometricType.FingerVein]: 'Finger Vein',
  [BiometricType.PalmVein]: 'Palm Vein',
  [BiometricType.VisibleLightFace]: 'Visible Light Face (AI/DL)',
  [BiometricType.PalmMulti]: 'Palm (Combined Vein + Print)',
  [BiometricType.CardRfid]: 'RFID / Proximity / Smart Card',
  [BiometricType.PinPassword]: 'PIN / Password',
};

/** Standard ZKTeco/ADMS VerifyType codes recorded in ATTLOG entries. */
export enum VerifyMode {
  Password = 0,
  Fingerprint = 1,
  Card = 2,
  PasswordOrFingerprint = 3,
  CardRfid = 4,
  FingerprintOrCard = 5,
  CardOrPassword = 6,
  CardAndFingerprint = 7,
  FingerprintAndPassword = 8,
  CardAndPassword = 9,
  Face = 15,
  FaceAndFingerprint = 16,
  Palm = 20,
  VisibleLightFace = 25,
  Iris = 26,
  FingerVein = 27,
  Voice = 28,
}

export enum PunchStatus {
  CheckIn = 0,
  CheckOut = 1,
  BreakOut = 2,
  BreakIn = 3,
  OvertimeIn = 4,
  OvertimeOut = 5,
}

export type CommandLifecycleStatus = 'QUEUED' | 'SENT' | 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT';

export interface BiometricTemplate {
  pin: string;
  bioType: BiometricType;
  /** Slot/finger/template index (e.g. 0-9 for fingers, 50 for legacy face) */
  index: number;
  majorVersion?: string;
  minorVersion?: string;
  format?: number;
  valid: boolean;
  duress?: boolean;
  sizeBytes: number;
  /** Base64 or opaque encoded template payload — never log raw templates in prod */
  templateData: string;
}

export interface BiometricUser {
  pin: string;
  name: string;
  privilege: number;
  password?: string;
  cardNumber?: string;
  group?: number;
  timeZone?: string;
  verifyMode?: VerifyMode;
}

export interface AttendanceRecord {
  deviceSn: string;
  pin: string;
  timestamp: string;
  status: PunchStatus;
  verifyMode: VerifyMode;
  workCode?: string;
  rawLine?: string;
}

export interface OperationLogEntry {
  deviceSn: string;
  opType: number;
  adminPin?: string;
  timestamp: string;
  rawValues: string[];
}

export interface DeviceInfo {
  sn: string;
  protocol: 'adms-http' | 'zk-tcp-4370' | 'custom';
  model?: string;
  firmware?: string;
  host?: string;
  port?: number;
  supportedBioTypes: BiometricType[];
  lastSeenAt: string;
  options?: Record<string, string>;
}

export interface DeviceCommand {
  id: number;
  deviceSn: string;
  opcode: string;
  payload: string;
  status: CommandLifecycleStatus;
  returnCode?: number;
  attempts: number;
  createdAt: string;
  sentAt?: string;
  completedAt?: string;
  rawAck?: string;
}

export interface CommandResult {
  commandId: number;
  deviceSn: string;
  opcode: string;
  returnCode: number;
  ok: boolean;
  raw?: string;
  timestamp: string;
}
