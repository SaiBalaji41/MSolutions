import { EventEmitter } from 'node:events';
import { ADMS_OPCODES } from '../opcodes';
import type { AdmsPushServer } from '../adms/server';
import type { ZkTcpClient } from '../tcp/tcpClient';
import {
  BiometricType,
  type BiometricUser,
  type DeviceCommand,
} from '../types';

/**
 * Extensible contract for additional biometric vendors (Hikvision ISAPI, Suprema,
 * Morpho, WebAuthn/FIDO2 passkeys, etc.).
 */
export interface IBiometricAdapter {
  readonly id: string;
  readonly protocol: 'adms-http' | 'zk-tcp-4370' | 'custom';
  readonly supportedBioTypes: BiometricType[];
  sendCommand(
    deviceSn: string,
    opcode: string,
    params?: Record<string, string | number | boolean | undefined>
  ): Promise<DeviceCommand | { ok: boolean; opcode: string }>;
}

/**
 * Unified bidirectional Biometric Hub coordinating ADMS HTTP Push devices,
 * TCP 4370 LAN terminals, and future vendor adapters behind one API.
 */
export class BiometricHub extends EventEmitter {
  private readonly admsServer?: AdmsPushServer;
  private readonly tcpClients = new Map<string, ZkTcpClient>();
  private readonly customAdapters = new Map<string, IBiometricAdapter>();

  constructor(admsServer?: AdmsPushServer) {
    super();
    this.admsServer = admsServer;
    if (admsServer) {
      admsServer.on('attendance', (records) => this.emit('attendance', records));
      admsServer.on('templates', (bundle) => this.emit('templates', bundle));
      admsServer.on('command:ack', (ack) => this.emit('command:ack', ack));
    }
  }

  registerTcpClient(deviceSn: string, client: ZkTcpClient): void {
    this.tcpClients.set(deviceSn, client);
    client.on('event', (pkt) => this.emit('tcp:event', { deviceSn, packet: pkt }));
  }

  registerCustomAdapter(adapter: IBiometricAdapter): void {
    this.customAdapters.set(adapter.id, adapter);
  }

  /** Pushes or updates a user record across the target device's protocol. */
  async upsertUser(deviceSn: string, user: BiometricUser): Promise<DeviceCommand> {
    if (!this.admsServer) {
      throw new Error('ADMS server is not attached for bidirectional user sync');
    }
    return this.admsServer.enqueueCommand(deviceSn, ADMS_OPCODES.DATA_UPDATE_USERINFO, {
      PIN: user.pin,
      Name: user.name,
      Pri: user.privilege,
      Passwd: user.password ?? '',
      Card: user.cardNumber ?? '0',
      Grp: user.group ?? 1,
      TZ: user.timeZone ?? '0000000100000000',
    });
  }

  /** Requests biometric templates for any modality (Fingerprint=1, Face=2, Palm=6/8, Iris=4, VL-Face=9). */
  async queryBiometricData(
    deviceSn: string,
    pin: string,
    bioType: BiometricType = BiometricType.General
  ): Promise<DeviceCommand> {
    if (!this.admsServer) {
      throw new Error('ADMS server is not attached for BIODATA query');
    }
    return this.admsServer.enqueueCommand(
      deviceSn,
      ADMS_OPCODES.DATA_QUERY_BIODATA,
      {
        tablename: 'biodata',
        fielddesc: '*',
        filter: `Pin=${pin},Type=${bioType}`,
      },
      ','
    );
  }

  /** Initiates remote biometric enrollment for ANY supported modality. */
  async startEnrollment(
    deviceSn: string,
    pin: string,
    bioType: BiometricType,
    index = 0
  ): Promise<DeviceCommand | { ok: boolean; protocol: 'zk-tcp-4370' }> {
    const tcp = this.tcpClients.get(deviceSn);
    if (tcp && tcp.isConnected && bioType === BiometricType.Fingerprint) {
      const ok = await tcp.startEnroll(pin, index);
      return { ok, protocol: 'zk-tcp-4370' };
    }
    if (!this.admsServer) {
      throw new Error(`No connected transport found for device ${deviceSn}`);
    }
    const opcode =
      bioType === BiometricType.Fingerprint ? ADMS_OPCODES.ENROLL_FP : ADMS_OPCODES.ENROLL_BIO;
    return this.admsServer.enqueueCommand(deviceSn, opcode, {
      PIN: pin,
      FID: index,
      Type: bioType,
      RETRY: 3,
      OVERWRITE: 1,
    });
  }

  /** Triggers remote door unlock via TCP 4370 or ADMS CONTROL DEVICE opcode. */
  async unlockDoor(
    deviceSn: string,
    durationSeconds = 5
  ): Promise<DeviceCommand | { ok: boolean; protocol: 'zk-tcp-4370' }> {
    const tcp = this.tcpClients.get(deviceSn);
    if (tcp && tcp.isConnected) {
      const ok = await tcp.unlockDoor(durationSeconds);
      return { ok, protocol: 'zk-tcp-4370' };
    }
    if (!this.admsServer) {
      throw new Error(`No connected transport found for device ${deviceSn}`);
    }
    return this.admsServer.enqueueCommand(
      deviceSn,
      `${ADMS_OPCODES.CONTROL_DEVICE} 010101${String(Math.min(255, durationSeconds)).padStart(2, '0')}`
    );
  }

  /** Sends a remote reboot command over either transport. */
  async rebootDevice(
    deviceSn: string
  ): Promise<DeviceCommand | { ok: boolean; protocol: 'zk-tcp-4370' }> {
    const tcp = this.tcpClients.get(deviceSn);
    if (tcp && tcp.isConnected) {
      const ok = await tcp.restart();
      return { ok, protocol: 'zk-tcp-4370' };
    }
    if (!this.admsServer) {
      throw new Error(`No connected transport found for device ${deviceSn}`);
    }
    return this.admsServer.enqueueCommand(deviceSn, ADMS_OPCODES.REBOOT);
  }

  listRegisteredAdapters(): string[] {
    return Array.from(this.customAdapters.keys());
  }
}
