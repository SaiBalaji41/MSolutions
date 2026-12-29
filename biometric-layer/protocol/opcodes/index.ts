export { ZK_TCP_OPCODES, ZK_EVENT_FLAGS, ADMS_OPCODES, getOpcodeMetadata, getTcpOpcodeName, buildAdmsCommandLine, describeAdmsReturnCode } from '../../opcodes';
export * from './ctap2';
export * from './iso7816';

export type SupportedProtocolId =
  | 'zk-tcp-4370'
  | 'adms-http'
  | 'fido2-ctap2'
  | 'ctaphid'
  | 'iso-7816-apdu';

export const PROTOCOL_REGISTRY: ReadonlyArray<{
  id: SupportedProtocolId;
  name: string;
  transport: string;
  status: 'implemented-simulated' | 'codec-verified-hardware-required';
  notes: string;
}> = [
  {
    id: 'adms-http',
    name: 'ZKTeco / eSSL ADMS (iClock) HTTP Push',
    transport: 'HTTP/HTTPS Push',
    status: 'implemented-simulated',
    notes: 'Full bidirectional /iclock/* server + parser + VirtualBiometricDevice verified.',
  },
  {
    id: 'zk-tcp-4370',
    name: 'ZKTeco / eSSL TCP Port 4370 Binary',
    transport: 'TCP/IP Socket',
    status: 'implemented-simulated',
    notes: 'Checksum, framing, CommKey, timestamp codecs & Node TCP client implemented; real hardware unverified.',
  },
  {
    id: 'fido2-ctap2',
    name: 'FIDO2 / CTAP2.0 & CTAP2.1',
    transport: 'WebAuthn / USB HID / BLE / NFC',
    status: 'codec-verified-hardware-required',
    notes: 'Official command byte registry & validation implemented; physical authenticator required for live capture.',
  },
  {
    id: 'ctaphid',
    name: 'CTAPHID USB Framing',
    transport: 'USB HID',
    status: 'codec-verified-hardware-required',
    notes: 'Official 64-byte HID INIT/CBOR/MSG/CANCEL/KEEPALIVE frame codec implemented.',
  },
  {
    id: 'iso-7816-apdu',
    name: 'ISO/IEC 7816-4 APDU',
    transport: 'USB CCID / NFC',
    status: 'codec-verified-hardware-required',
    notes: 'Official APDU encoder/decoder & SW1/SW2 status words implemented; smart card reader required.',
  },
];
