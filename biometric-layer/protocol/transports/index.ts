export type TransportType =
  | 'adms-http'
  | 'tcp-4370'
  | 'usb-hid'
  | 'usb-ccid'
  | 'serial'
  | 'ble'
  | 'nfc'
  | 'webauthn'
  | 'vendor-sdk';

export interface TransportDescriptor {
  type: TransportType;
  label: string;
  browserDirectSupported: boolean;
  nodeBridgeRequired: boolean;
  hardwareDetected: false | boolean;
  availabilityNote: string;
}

/** Honest transport matrix — never claims raw USB/Serial/BLE/SDK hardware is attached when absent. */
export const TRANSPORT_CAPABILITIES: ReadonlyArray<TransportDescriptor> = [
  {
    type: 'adms-http',
    label: 'Network HTTP Push (ADMS / iClock)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'Server listener & virtual device verified; connect physical terminal over LAN/TLS.',
  },
  {
    type: 'tcp-4370',
    label: 'Network TCP Socket (Port 4370)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'Binary client & checksum codec ready; requires reachable terminal on LAN.',
  },
  {
    type: 'webauthn',
    label: 'WebAuthn / FIDO2 Platform & Security Key',
    browserDirectSupported: true,
    nodeBridgeRequired: false,
    hardwareDetected: false,
    availabilityNote: 'Capability detected dynamically in browser via window.PublicKeyCredential.',
  },
  {
    type: 'usb-hid',
    label: 'USB HID (CTAPHID)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'CTAPHID 64-byte framing codec ready; requires local HID bridge & physical key.',
  },
  {
    type: 'usb-ccid',
    label: 'USB CCID Smart Card (ISO 7816-4)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'APDU codec & status words ready; requires PC/SC driver & reader hardware.',
  },
  {
    type: 'serial',
    label: 'Serial / RS-232 / RS-485',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'Requires native serialport bridge & attached hardware.',
  },
  {
    type: 'ble',
    label: 'Bluetooth Low Energy (BLE)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'Requires BLE host adapter & vendor GATT specification.',
  },
  {
    type: 'nfc',
    label: 'NFC Contactless Reader',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'Requires NFC reader hardware & APDU session bridge.',
  },
  {
    type: 'vendor-sdk',
    label: 'Vendor Native SDK (Suprema / Morpho / Hikvision)',
    browserDirectSupported: false,
    nodeBridgeRequired: true,
    hardwareDetected: false,
    availabilityNote: 'SDK_REQUIRED — install licensed vendor SDK & configure adapter.',
  },
];
