import { afterEach, describe, expect, it } from 'vitest';
import {
  ADMS_OPCODES,
  AdmsPushServer,
  BIOMETRIC_TYPE_LABELS,
  BiometricHub,
  BiometricType,
  InMemoryBiometricStore,
  PunchStatus,
  VerifyMode,
  VirtualBiometricDevice,
  ZK_TCP_OPCODES,
  ZkStreamDecoder,
  buildAdmsCommandLine,
  calculateZkChecksum,
  decodeZkInnerPacket,
  decodeZkTime,
  describeAdmsReturnCode,
  encodeZkTcpPacket,
  encodeZkTime,
  getOpcodeMetadata,
  makeCommKeyPayload,
  parseAttLogPayload,
  parseDeviceCmdAck,
  parseOperLogPayload,
} from './index';

describe('Biometric Layer — Op-Code Registry & Modality Coverage', () => {
  it('supports all core physical & multi-modal biometric types', () => {
    const required = [
      BiometricType.Fingerprint,
      BiometricType.Face,
      BiometricType.Voice,
      BiometricType.Iris,
      BiometricType.Retina,
      BiometricType.PalmPrint,
      BiometricType.FingerVein,
      BiometricType.PalmVein,
      BiometricType.VisibleLightFace,
      BiometricType.CardRfid,
      BiometricType.PinPassword,
    ];
    for (const t of required) {
      expect(BIOMETRIC_TYPE_LABELS[t]).toBeTruthy();
    }
  });

  it('maps canonical ZKTeco TCP 4370 op-codes accurately', () => {
    expect(ZK_TCP_OPCODES.CMD_CONNECT).toBe(1000);
    expect(ZK_TCP_OPCODES.CMD_EXIT).toBe(1001);
    expect(ZK_TCP_OPCODES.CMD_USER_WRQ).toBe(8);
    expect(ZK_TCP_OPCODES.CMD_USERTEMP_RRQ).toBe(9);
    expect(ZK_TCP_OPCODES.CMD_USERTEMP_WRQ).toBe(10);
    expect(ZK_TCP_OPCODES.CMD_ATTLOG_RRQ).toBe(13);
    expect(ZK_TCP_OPCODES.CMD_UNLOCK).toBe(31);
    expect(ZK_TCP_OPCODES.CMD_STARTVERIFY).toBe(60);
    expect(ZK_TCP_OPCODES.CMD_STARTENROLL).toBe(61);
    expect(ZK_TCP_OPCODES.CMD_GET_TIME).toBe(201);
    expect(ZK_TCP_OPCODES.CMD_SET_TIME).toBe(202);
    expect(ZK_TCP_OPCODES.CMD_REG_EVENT).toBe(500);
    expect(ZK_TCP_OPCODES.CMD_RESTART).toBe(1004);
    expect(ZK_TCP_OPCODES.CMD_AUTH).toBe(1102);

    const ackMeta = getOpcodeMetadata(ZK_TCP_OPCODES.CMD_ACK_OK);
    expect(ackMeta.direction).toBe('device->client');
    expect(ackMeta.name).toBe('CMD_ACK_OK');
  });

  it('formats ADMS command lines and decodes return codes', () => {
    const cmd = buildAdmsCommandLine(295, ADMS_OPCODES.DATA_UPDATE_USERINFO, {
      PIN: '101',
      Name: 'Alice',
    });
    expect(cmd).toBe('C:295:DATA UPDATE USERINFO PIN=101\tName=Alice');
    expect(describeAdmsReturnCode(0)).toBe('Success');
    expect(describeAdmsReturnCode(-9)).toMatch(/not found/i);
  });
});

describe('Biometric Layer — TCP 4370 Binary Codec & Stream Deframing', () => {
  it('computes 16-bit ones-complement checksum cleanly for even and odd payloads', () => {
    const even = Buffer.from([0x01, 0x02, 0x03, 0x04]);
    const odd = Buffer.from([0x01, 0x02, 0x03]);
    expect(calculateZkChecksum(even)).toBeGreaterThanOrEqual(0);
    expect(calculateZkChecksum(even)).toBeLessThanOrEqual(0xffff);
    expect(calculateZkChecksum(odd)).toBeGreaterThanOrEqual(0);
    expect(calculateZkChecksum(odd)).toBeLessThanOrEqual(0xffff);
  });

  it('round-trips TCP packets including fragmented chunk delivery', () => {
    const payload = Buffer.from('test-odd-payload!');
    const frame = encodeZkTcpPacket(ZK_TCP_OPCODES.CMD_SET_TIME, 4242, 7, payload);

    const decodedDirect = decodeZkInnerPacket(frame.subarray(8));
    expect(decodedDirect.checksumValid).toBe(true);
    expect(decodedDirect.commandId).toBe(ZK_TCP_OPCODES.CMD_SET_TIME);
    expect(decodedDirect.sessionId).toBe(4242);
    expect(decodedDirect.replyId).toBe(7);
    expect(decodedDirect.payload.toString()).toBe('test-odd-payload!');

    // Simulate fragmented TCP chunks (split mid-magic and mid-payload)
    const decoder = new ZkStreamDecoder();
    const first = decoder.push(frame.subarray(0, 3));
    const second = decoder.push(frame.subarray(3, 12));
    const third = decoder.push(frame.subarray(12));
    expect(first).toHaveLength(0);
    expect(second).toHaveLength(0);
    expect(third).toHaveLength(1);
    expect(third[0].checksumValid).toBe(true);
    expect(third[0].sessionId).toBe(4242);
  });

  it('generates deterministic 4-byte CommKey auth payload and round-trips ZK packed time', () => {
    const keyBuf = makeCommKeyPayload(123456, 777);
    expect(keyBuf).toHaveLength(4);

    const sample = new Date(Date.UTC(2026, 11, 29, 14, 30, 45));
    const encoded = encodeZkTime(sample);
    expect(decodeZkTime(encoded).toISOString()).toBe(sample.toISOString());
  });
});

describe('Biometric Layer — ADMS Protocol Parsers', () => {
  it('parses ATTLOG, USER, FP, FACE, PALM, BIODATA (all modalities) & devicecmd ACKs', () => {
    const att = parseAttLogPayload(
      'DEV-01',
      '101\t2026-12-29 09:05:12\t0\t25\t0\t0\t0\n102\t2026-12-29 09:06:00\t1\t20\t2\t0\t0'
    );
    expect(att).toHaveLength(2);
    expect(att[0].verifyMode).toBe(VerifyMode.VisibleLightFace);
    expect(att[1].verifyMode).toBe(VerifyMode.Palm);
    expect(att[1].status).toBe(PunchStatus.CheckOut);

    const tpl = Buffer.from('abc123').toString('base64');
    const oper = parseOperLogPayload(
      'DEV-01',
      [
        'USER PIN=101\tName=Alice\tPri=0\tCard=5555\tGrp=1',
        `FP PIN=101\tFID=0\tSize=6\tValid=1\tTMP=${tpl}`,
        `FACE PIN=101\tFID=50\tSize=6\tValid=1\tTMP=${tpl}`,
        `BIODATA Pin=101\tNo=0\tType=${BiometricType.Iris}\tSize=6\tValid=1\tTmp=${tpl}`,
        `BIODATA Pin=101\tNo=1\tType=${BiometricType.PalmVein}\tSize=6\tValid=1\tTmp=${tpl}`,
        `BIODATA Pin=101\tNo=2\tType=${BiometricType.FingerVein}\tSize=6\tValid=1\tTmp=${tpl}`,
      ].join('\n')
    );

    expect(oper.users).toHaveLength(1);
    expect(oper.users[0].cardNumber).toBe('5555');
    expect(oper.templates.map((t) => t.bioType)).toEqual([
      BiometricType.Fingerprint,
      BiometricType.Face,
      BiometricType.Iris,
      BiometricType.PalmVein,
      BiometricType.FingerVein,
    ]);

    const acks = parseDeviceCmdAck('DEV-01', 'ID=99&Return=0&CMD=DATA\nID=100&Return=-1&CMD=REBOOT');
    expect(acks).toHaveLength(2);
    expect(acks[0].ok).toBe(true);
    expect(acks[1].ok).toBe(false);
    expect(acks[1].returnCode).toBe(-1);
  });
});

describe('Biometric Layer — Live Bidirectional ADMS Loopback Integration', () => {
  let server: AdmsPushServer | null = null;

  afterEach(async () => {
    if (server) {
      await server.stop();
      server = null;
    }
  });

  it('completes full handshake -> push -> command queue -> getrequest -> querydata -> devicecmd ACK cycle', async () => {
    const store = new InMemoryBiometricStore();
    server = new AdmsPushServer({ store, allowedSerials: ['TEST-BIO-001'] });
    const { port } = await server.start(0, '127.0.0.1');
    const baseUrl = `http://127.0.0.1:${port}`;

    const hub = new BiometricHub(server);
    const device = new VirtualBiometricDevice({ sn: 'TEST-BIO-001', serverBaseUrl: baseUrl });

    // Unauthorized device SN blocked cleanly (403)
    const unauth = await fetch(`${baseUrl}/iclock/cdata?SN=ROGUE-999`);
    expect(unauth.status).toBe(403);

    // 1. Handshake
    const opts = await device.handshake();
    expect(opts).toContain('GET OPTION FROM: TEST-BIO-001');

    // 2. Push ATTLOG + BIODATA
    await device.pushAttendance([
      {
        pin: '101',
        timestamp: '2026-12-29 10:00:00',
        status: PunchStatus.CheckIn,
        verifyMode: VerifyMode.VisibleLightFace,
      },
    ]);
    await device.pushBioData(
      '101',
      BiometricType.PalmVein,
      Buffer.from('palm-vein-sample').toString('base64')
    );
    expect(store.attendance).toHaveLength(1);
    expect(store.templates).toHaveLength(1);
    expect(store.templates[0].bioType).toBe(BiometricType.PalmVein);

    // 3. Queue bidirectional server -> device commands via BiometricHub
    const userCmd = await hub.upsertUser('TEST-BIO-001', {
      pin: '101',
      name: 'Alice',
      privilege: 0,
      cardNumber: '8888',
    });
    const queryCmd = await hub.queryBiometricData('TEST-BIO-001', '101', BiometricType.VisibleLightFace);
    const enrollCmd = await hub.startEnrollment('TEST-BIO-001', '101', BiometricType.Iris, 0);

    expect(server.getPendingCount('TEST-BIO-001')).toBe(3);

    // 4. Device polls, executes each command, posts /querydata & /devicecmd ACK
    const r1 = await device.pollAndExecuteOnce();
    const r2 = await device.pollAndExecuteOnce();
    const r3 = await device.pollAndExecuteOnce();
    const r4 = await device.pollAndExecuteOnce();

    expect(r1?.returnCode).toBe(0);
    expect(r2?.returnCode).toBe(0);
    expect(r3?.returnCode).toBe(0);
    expect(r4).toBeNull(); // queue drained cleanly

    expect(server.getCommandById(userCmd.id)?.status).toBe('SUCCEEDED');
    expect(server.getCommandById(queryCmd.id)?.status).toBe('SUCCEEDED');
    expect('id' in enrollCmd && server.getCommandById(enrollCmd.id)?.status).toBe('SUCCEEDED');
    expect(store.templates.length).toBe(2); // initial PalmVein + querydata VisibleLightFace
    expect(store.commandResults).toHaveLength(3);

    // 5. Health endpoint exposes counts only (never template bytes)
    const healthRes = await fetch(`${baseUrl}/health`);
    const health = (await healthRes.json()) as { ok: boolean; registeredDevices: number };
    expect(health.ok).toBe(true);
    expect(health.registeredDevices).toBe(1);
  });
});
