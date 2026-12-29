import {
  BiometricType,
  PunchStatus,
  VerifyMode,
  type AttendanceRecord,
  type BiometricTemplate,
  type BiometricUser,
  type CommandResult,
  type OperationLogEntry,
} from '../types';

/**
 * Pure parsers & formatters for the ZKTeco / eSSL ADMS (iClock) HTTP Push Protocol.
 * Supports ATTLOG, OPERLOG, USERINFO, FP, FACE, PALM, BIODATA (types 0–9), and devicecmd ACKs.
 */

export function parseKeyValueTabLine(line: string): Record<string, string> {
  const result: Record<string, string> = {};
  const parts = line.split('\t');
  for (const raw of parts) {
    const eq = raw.indexOf('=');
    if (eq <= 0) continue;
    const key = raw.slice(0, eq).trim();
    const val = raw.slice(eq + 1).trim();
    result[key] = val;
  }
  return result;
}

export function buildAdmsHandshakeOptions(
  sn: string,
  opts?: {
    stamp?: number;
    opStamp?: number;
    realtime?: boolean;
    delaySeconds?: number;
    transInterval?: number;
  }
): string {
  const stamp = opts?.stamp ?? 0;
  const opStamp = opts?.opStamp ?? 0;
  const realtime = opts?.realtime === false ? 0 : 1;
  const delay = opts?.delaySeconds ?? 10;
  const transInterval = opts?.transInterval ?? 1;

  return [
    `GET OPTION FROM: ${sn}`,
    `ATTLOGStamp=${stamp}`,
    `OPERLOGStamp=${opStamp}`,
    `ATTPHOTOStamp=None`,
    `ErrorDelay=60`,
    `Delay=${delay}`,
    `TransTimes=00:00;14:05`,
    `TransInterval=${transInterval}`,
    `TransFlag=TransData AttLog\tOpLog\tAttPhoto\tEnrollUser\tChgUser\tEnrollFP\tChgFP\tFACE\tBioData`,
    `TimeZone=5.5`,
    `Realtime=${realtime}`,
    `Encrypt=None`,
  ].join('\n');
}

/** Parses POST /iclock/cdata?table=ATTLOG payload into typed attendance records. */
export function parseAttLogPayload(deviceSn: string, rawBody: string): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  for (const line of rawBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const cols = trimmed.split('\t');
    if (cols.length < 2) continue;

    const pin = cols[0].trim();
    const timestamp = cols[1].trim();
    const statusNum = Number.parseInt(cols[2] ?? '0', 10);
    const verifyNum = Number.parseInt(cols[3] ?? '0', 10);
    const workCode = cols[4]?.trim();

    records.push({
      deviceSn,
      pin,
      timestamp,
      status: (Number.isFinite(statusNum) ? statusNum : 0) as PunchStatus,
      verifyMode: (Number.isFinite(verifyNum) ? verifyNum : 0) as VerifyMode,
      workCode: workCode && workCode !== '0' ? workCode : undefined,
      rawLine: trimmed,
    });
  }
  return records;
}

export interface ParsedOperLogBundle {
  users: BiometricUser[];
  templates: BiometricTemplate[];
  operationLogs: OperationLogEntry[];
}

function parseTemplateRecord(
  prefix: string,
  kv: Record<string, string>
): BiometricTemplate | null {
  const pin = kv.Pin ?? kv.PIN;
  const tmp = kv.Tmp ?? kv.TMP ?? '';
  if (!pin || !tmp) return null;

  let bioType = BiometricType.General;
  if (prefix === 'FP') {
    bioType = BiometricType.Fingerprint;
  } else if (prefix === 'FACE') {
    bioType = BiometricType.Face;
  } else if (prefix === 'PALM') {
    bioType = BiometricType.PalmPrint;
  } else if (prefix === 'BIODATA') {
    const parsedType = Number.parseInt(kv.Type ?? '0', 10);
    bioType = (Number.isFinite(parsedType) ? parsedType : BiometricType.General) as BiometricType;
  }

  const indexNum = Number.parseInt(kv.No ?? kv.FID ?? '0', 10);
  const sizeNum = Number.parseInt(kv.Size ?? String(Buffer.from(tmp, 'base64').length), 10);

  return {
    pin,
    bioType,
    index: Number.isFinite(indexNum) ? indexNum : 0,
    majorVersion: kv.MajorVer,
    minorVersion: kv.MinorVer,
    format: kv.Format ? Number.parseInt(kv.Format, 10) : undefined,
    valid: (kv.Valid ?? '1') !== '0',
    duress: (kv.Duress ?? '0') === '1',
    sizeBytes: Number.isFinite(sizeNum) ? sizeNum : tmp.length,
    templateData: tmp,
  };
}

/**
 * Parses POST /iclock/cdata?table=OPERLOG (and direct BIODATA/FP/FACE/USERINFO tables).
 * Extracts user profiles, ALL biometric template types (Type 0-9), and operation logs.
 */
export function parseOperLogPayload(deviceSn: string, rawBody: string): ParsedOperLogBundle {
  const users: BiometricUser[] = [];
  const templates: BiometricTemplate[] = [];
  const operationLogs: OperationLogEntry[] = [];

  for (const line of rawBody.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const spaceIdx = trimmed.indexOf(' ');
    const prefix = (spaceIdx > 0 ? trimmed.slice(0, spaceIdx) : '').toUpperCase();
    const rest = spaceIdx > 0 ? trimmed.slice(spaceIdx + 1) : trimmed;

    if (prefix === 'USER' || prefix === 'USERINFO') {
      const kv = parseKeyValueTabLine(rest);
      const pin = kv.PIN ?? kv.Pin;
      if (!pin) continue;
      users.push({
        pin,
        name: kv.Name ?? '',
        privilege: Number.parseInt(kv.Pri ?? '0', 10) || 0,
        password: kv.Passwd || undefined,
        cardNumber: kv.Card && kv.Card !== '0' ? kv.Card : undefined,
        group: kv.Grp ? Number.parseInt(kv.Grp, 10) : undefined,
        timeZone: kv.TZ || undefined,
        verifyMode: kv.Verify ? (Number.parseInt(kv.Verify, 10) as VerifyMode) : undefined,
      });
      continue;
    }

    if (prefix === 'FP' || prefix === 'FACE' || prefix === 'PALM' || prefix === 'BIODATA') {
      const kv = parseKeyValueTabLine(rest);
      const tpl = parseTemplateRecord(prefix, kv);
      if (tpl) templates.push(tpl);
      continue;
    }

    if (prefix === 'OPLOG') {
      const cols = rest.split('\t');
      operationLogs.push({
        deviceSn,
        opType: Number.parseInt(cols[0] ?? '0', 10) || 0,
        adminPin: cols[1]?.trim() || undefined,
        timestamp: cols[2]?.trim() || '',
        rawValues: cols.slice(3),
      });
    }
  }

  return { users, templates, operationLogs };
}

/**
 * Parses /iclock/devicecmd acknowledgment payloads (supports POST body lines OR URL query params).
 * Example: `ID=101&Return=0&CMD=DATA`
 */
export function parseDeviceCmdAck(
  deviceSn: string,
  rawBody: string,
  queryParams?: Record<string, string | undefined>
): CommandResult[] {
  const results: CommandResult[] = [];
  const now = new Date().toISOString();

  const parsePairString = (text: string) => {
    const params = new URLSearchParams(text.trim());
    const idRaw = params.get('ID');
    const retRaw = params.get('Return');
    if (idRaw === null || retRaw === null) return;
    const commandId = Number.parseInt(idRaw, 10);
    const returnCode = Number.parseInt(retRaw, 10);
    if (!Number.isFinite(commandId) || !Number.isFinite(returnCode)) return;
    results.push({
      commandId,
      deviceSn,
      opcode: params.get('CMD') ?? 'UNKNOWN',
      returnCode,
      ok: returnCode >= 0,
      raw: text.trim(),
      timestamp: now,
    });
  };

  for (const line of rawBody.split(/\r?\n/)) {
    if (line.trim()) parsePairString(line);
  }

  if (results.length === 0 && queryParams?.ID && queryParams?.Return) {
    const qs = new URLSearchParams();
    qs.set('ID', queryParams.ID);
    qs.set('Return', queryParams.Return);
    if (queryParams.CMD) qs.set('CMD', queryParams.CMD);
    parsePairString(qs.toString());
  }

  return results;
}
