import {
  AdmsPushServer,
  BIOMETRIC_TYPE_LABELS,
  BiometricHub,
  BiometricType,
  InMemoryBiometricStore,
  PunchStatus,
  VerifyMode,
  VirtualBiometricDevice,
  ZK_TCP_OPCODES,
  decodeZkInnerPacket,
  encodeZkTcpPacket,
  getOpcodeMetadata,
} from './index.ts';

async function runDemo() {
  console.log('=== BIOMETRIC INTEGRATION LAYER — LIVE BIDIRECTIONAL DEMO ===\n');

  // 1. TCP 4370 Binary Op-Code Packet Encoding & Checksum Demo
  const connectFrame = encodeZkTcpPacket(ZK_TCP_OPCODES.CMD_CONNECT, 0, 0);
  const decoded = decodeZkInnerPacket(connectFrame.subarray(8));
  console.log('[TCP 4370] Encoded CMD_CONNECT (1000) frame:', connectFrame.toString('hex'));
  console.log('[TCP 4370] Decoded:', {
    ...getOpcodeMetadata(decoded.commandId),
    checksum: `0x${decoded.checksum.toString(16).padStart(4, '0')}`,
    checksumValid: decoded.checksumValid,
  });

  // 2. Start Live Bidirectional ADMS HTTP Push Server
  const store = new InMemoryBiometricStore();
  const server = new AdmsPushServer({ store, allowedSerials: ['DEMO-ZK-001'] });
  const { port } = await server.start(0, '127.0.0.1');
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`\n[ADMS Server] Listening on ${baseUrl}`);

  const hub = new BiometricHub(server);
  const device = new VirtualBiometricDevice({ sn: 'DEMO-ZK-001', serverBaseUrl: baseUrl });

  // 3. Device Handshake
  const handshakeResp = await device.handshake();
  console.log('\n[Device -> Server] Handshake OK:', handshakeResp.split('\n')[0]);

  // 4. Push Multi-Biometric Attendance Logs
  const attResp = await device.pushAttendance([
    { pin: '101', timestamp: '2026-12-29 09:00:01', status: PunchStatus.CheckIn, verifyMode: VerifyMode.Fingerprint },
    { pin: '102', timestamp: '2026-12-29 09:01:14', status: PunchStatus.CheckIn, verifyMode: VerifyMode.VisibleLightFace },
    { pin: '103', timestamp: '2026-12-29 09:02:30', status: PunchStatus.CheckIn, verifyMode: VerifyMode.Palm },
    { pin: '104', timestamp: '2026-12-29 09:03:45', status: PunchStatus.CheckIn, verifyMode: VerifyMode.Iris },
    { pin: '105', timestamp: '2026-12-29 09:05:10', status: PunchStatus.CheckOut, verifyMode: VerifyMode.CardRfid },
  ]);
  console.log(`[Device -> Server] Pushed 5 multi-modal ATTLOG punches -> ${attResp}`);

  // 5. Push BIODATA Templates Across Modalities
  for (const bioType of [
    BiometricType.Fingerprint,
    BiometricType.Face,
    BiometricType.VisibleLightFace,
    BiometricType.PalmVein,
    BiometricType.Iris,
  ]) {
    const sample = Buffer.from(`sample-${bioType}-template`).toString('base64');
    await device.pushBioData('101', bioType, sample, bioType === BiometricType.Fingerprint ? 0 : 0);
    console.log(`[Device -> Server] Stored BIODATA Type ${bioType} (${BIOMETRIC_TYPE_LABELS[bioType]})`);
  }

  // 6. Queue Bidirectional Server -> Device Commands
  const c1 = await hub.upsertUser('DEMO-ZK-001', { pin: '106', name: 'Riya Sharma', privilege: 0, cardNumber: '449912' });
  const c2 = await hub.queryBiometricData('DEMO-ZK-001', '101', BiometricType.VisibleLightFace);
  const c3 = await hub.startEnrollment('DEMO-ZK-001', '106', BiometricType.Iris, 0);
  const c4 = await hub.unlockDoor('DEMO-ZK-001', 5);
  console.log(`\n[Server Queue] Queued ${server.getPendingCount('DEMO-ZK-001')} bidirectional op-codes`);

  // 7. Device Polls /getrequest, Executes Each Command & Replies to /devicecmd (+ /querydata)
  let step = 0;
  while (true) {
    const result = await device.pollAndExecuteOnce();
    if (!result) break;
    step += 1;
    console.log(`[Bidirectional #${step}] Sent "${result.commandReceived}" -> ACK Return=${result.returnCode}`);
  }

  // 8. Final Lifecycle Summary & Health Check
  const health = await (await fetch(`${baseUrl}/health`)).json();
  console.log('\n[Summary]', {
    attendanceStored: store.attendance.length,
    templatesStored: store.templates.length,
    commandStatuses: [c1, c2, c3, c4].map((c) => ({
      id: 'id' in c ? c.id : undefined,
      status: 'id' in c ? server.getCommandById(c.id)?.status : 'TCP',
    })),
    health,
  });

  await server.stop();
  console.log('\n[ADMS Server] Stopped cleanly.');
}

runDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
