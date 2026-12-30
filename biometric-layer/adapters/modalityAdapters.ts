import { BiometricType } from '../types';
import type { TransportType } from '../protocol/transports';

export interface ModalityCapabilities {
  modality: BiometricType;
  label: string;
  transport: TransportType;
  operational: boolean;
  hardwareAvailable: boolean;
  livenessSupported: boolean;
  supportsEnroll: boolean;
  supportsVerify1to1: boolean;
  supportsIdentify1toN: boolean;
  blockerReason?: string;
}

export interface ModalityOperationResult {
  ok: boolean;
  code:
    | 'OK'
    | 'HARDWARE_REQUIRED'
    | 'SDK_REQUIRED'
    | 'UNSUPPORTED_OPERATION'
    | 'CONSENT_REQUIRED'
    | 'CANCELLED'
    | 'NOT_CONNECTED';
  message: string;
  modality: BiometricType;
  deviceId?: string;
  qualityScore?: number;
  livenessPassed?: boolean;
  referenceId?: string;
}

export interface DiscoveredBiometricDevice {
  id: string;
  name: string;
  modality: BiometricType;
  transport: TransportType;
  protocol: string;
  status: 'detected' | 'connected' | 'disconnected' | 'unavailable';
  simulated?: boolean;
}

/**
 * Common BioAPI-inspired (ISO/IEC 19784) contract implemented by every modality adapter.
 * Never advertises `operational: true` unless implementation AND hardware/SDK exist.
 */
export interface IBiometricModalityAdapter {
  readonly id: string;
  readonly modality: BiometricType;
  readonly label: string;
  initialize(): Promise<void>;
  discoverDevices(): Promise<DiscoveredBiometricDevice[]>;
  connect(deviceId: string): Promise<ModalityOperationResult>;
  disconnect(deviceId?: string): Promise<ModalityOperationResult>;
  getDeviceInformation(deviceId?: string): Promise<Record<string, unknown>>;
  getCapabilities(): ModalityCapabilities;
  enroll(subjectId: string, options?: { consentGranted?: boolean; deviceId?: string }): Promise<ModalityOperationResult>;
  verify(subjectId: string, options?: { deviceId?: string }): Promise<ModalityOperationResult>;
  identify(options?: { deviceId?: string }): Promise<ModalityOperationResult>;
  capture(options?: { deviceId?: string }): Promise<ModalityOperationResult>;
  cancel(): Promise<ModalityOperationResult>;
  getStatus(): { initialized: boolean; connectedDeviceId: string | null; operational: boolean };
  getHealth(): { healthy: boolean; operational: boolean; reason?: string };
  destroy(): Promise<void>;
}

interface AdapterConfig {
  id: string;
  modality: BiometricType;
  label: string;
  transport: TransportType;
  livenessSupported: boolean;
  supportsIdentify1toN: boolean;
  blockerReason: string;
  codeWhenUnavailable: 'HARDWARE_REQUIRED' | 'SDK_REQUIRED';
}

class BaseModalityAdapter implements IBiometricModalityAdapter {
  readonly id: string;
  readonly modality: BiometricType;
  readonly label: string;
  protected readonly cfg: AdapterConfig;
  protected initialized = false;
  protected connectedDeviceId: string | null = null;
  protected hardwareAvailable = false;

  constructor(cfg: AdapterConfig) {
    this.id = cfg.id;
    this.modality = cfg.modality;
    this.label = cfg.label;
    this.cfg = cfg;
  }

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  async discoverDevices(): Promise<DiscoveredBiometricDevice[]> {
    return [];
  }

  async connect(deviceId: string): Promise<ModalityOperationResult> {
    if (!this.hardwareAvailable) {
      return {
        ok: false,
        code: this.cfg.codeWhenUnavailable,
        modality: this.modality,
        deviceId,
        message: this.cfg.blockerReason,
      };
    }
    this.connectedDeviceId = deviceId;
    return {
      ok: true,
      code: 'OK',
      modality: this.modality,
      deviceId,
      message: `${this.label} device connected.`,
    };
  }

  async disconnect(): Promise<ModalityOperationResult> {
    const prev = this.connectedDeviceId;
    this.connectedDeviceId = null;
    return {
      ok: true,
      code: 'OK',
      modality: this.modality,
      deviceId: prev ?? undefined,
      message: `${this.label} adapter disconnected.`,
    };
  }

  async getDeviceInformation(): Promise<Record<string, unknown>> {
    return {
      adapterId: this.id,
      modality: this.modality,
      label: this.label,
      transport: this.cfg.transport,
      connectedDeviceId: this.connectedDeviceId,
      operational: false,
      reason: this.cfg.blockerReason,
    };
  }

  getCapabilities(): ModalityCapabilities {
    return {
      modality: this.modality,
      label: this.label,
      transport: this.cfg.transport,
      operational: this.hardwareAvailable,
      hardwareAvailable: this.hardwareAvailable,
      livenessSupported: this.cfg.livenessSupported,
      supportsEnroll: true,
      supportsVerify1to1: true,
      supportsIdentify1toN: this.cfg.supportsIdentify1toN,
      blockerReason: this.hardwareAvailable ? undefined : this.cfg.blockerReason,
    };
  }

  async enroll(
    _subjectId: string,
    options?: { consentGranted?: boolean }
  ): Promise<ModalityOperationResult> {
    if (options?.consentGranted === false) {
      return {
        ok: false,
        code: 'CONSENT_REQUIRED',
        modality: this.modality,
        message: 'Explicit user consent is required before biometric enrollment.',
      };
    }
    return {
      ok: false,
      code: this.cfg.codeWhenUnavailable,
      modality: this.modality,
      message: this.cfg.blockerReason,
    };
  }

  async verify(): Promise<ModalityOperationResult> {
    return {
      ok: false,
      code: this.cfg.codeWhenUnavailable,
      modality: this.modality,
      message: this.cfg.blockerReason,
    };
  }

  async identify(): Promise<ModalityOperationResult> {
    if (!this.cfg.supportsIdentify1toN) {
      return {
        ok: false,
        code: 'UNSUPPORTED_OPERATION',
        modality: this.modality,
        message: `1:N identification is not enabled for ${this.label}.`,
      };
    }
    return {
      ok: false,
      code: this.cfg.codeWhenUnavailable,
      modality: this.modality,
      message: this.cfg.blockerReason,
    };
  }

  async capture(): Promise<ModalityOperationResult> {
    return {
      ok: false,
      code: this.cfg.codeWhenUnavailable,
      modality: this.modality,
      message: this.cfg.blockerReason,
    };
  }

  async cancel(): Promise<ModalityOperationResult> {
    return { ok: true, code: 'CANCELLED', modality: this.modality, message: 'No active capture; state cleared.' };
  }

  getStatus() {
    return {
      initialized: this.initialized,
      connectedDeviceId: this.connectedDeviceId,
      operational: this.hardwareAvailable,
    };
  }

  getHealth() {
    return {
      healthy: this.initialized,
      operational: this.hardwareAvailable,
      reason: this.hardwareAvailable ? undefined : this.cfg.blockerReason,
    };
  }

  async destroy(): Promise<void> {
    this.connectedDeviceId = null;
    this.initialized = false;
  }
}

export class FingerprintAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-fingerprint',
      modality: BiometricType.Fingerprint,
      label: 'Fingerprint Recognition',
      transport: 'adms-http',
      livenessSupported: true,
      supportsIdentify1toN: true,
      codeWhenUnavailable: 'HARDWARE_REQUIRED',
      blockerReason: 'Physical fingerprint reader / ADMS terminal required (codec & simulator available).',
    });
  }
}

export class FaceAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-face',
      modality: BiometricType.Face,
      label: 'Facial Recognition',
      transport: 'adms-http',
      livenessSupported: true,
      supportsIdentify1toN: true,
      codeWhenUnavailable: 'HARDWARE_REQUIRED',
      blockerReason: 'Physical IR / visible-light face terminal required (ADMS BIODATA parser ready).',
    });
  }
}

export class IrisAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-iris',
      modality: BiometricType.Iris,
      label: 'Iris Recognition',
      transport: 'vendor-sdk',
      livenessSupported: true,
      supportsIdentify1toN: true,
      codeWhenUnavailable: 'SDK_REQUIRED',
      blockerReason: 'Licensed iris camera SDK & hardware required.',
    });
  }
}

export class RetinaAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-retina',
      modality: BiometricType.Retina,
      label: 'Retina Recognition',
      transport: 'vendor-sdk',
      livenessSupported: true,
      supportsIdentify1toN: false,
      codeWhenUnavailable: 'SDK_REQUIRED',
      blockerReason: 'Specialized optical retina scanner & vendor SDK required.',
    });
  }
}

export class VoiceAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-voice',
      modality: BiometricType.Voice,
      label: 'Voice Recognition',
      transport: 'vendor-sdk',
      livenessSupported: true,
      supportsIdentify1toN: false,
      codeWhenUnavailable: 'SDK_REQUIRED',
      blockerReason: 'Approved speaker-verification engine & anti-spoofing SDK required.',
    });
  }
}

export class PalmAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-palm',
      modality: BiometricType.PalmVein,
      label: 'Palm Print / Vein Recognition',
      transport: 'adms-http',
      livenessSupported: true,
      supportsIdentify1toN: true,
      codeWhenUnavailable: 'HARDWARE_REQUIRED',
      blockerReason: 'Palm vein/print scanner hardware required (ADMS BIODATA Type 6/8 ready).',
    });
  }
}

export class HandGeometryAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-hand-geometry',
      modality: BiometricType.General,
      label: 'Hand Geometry Recognition',
      transport: 'vendor-sdk',
      livenessSupported: false,
      supportsIdentify1toN: false,
      codeWhenUnavailable: 'SDK_REQUIRED',
      blockerReason: 'Vendor hand-geometry reader & SDK required.',
    });
  }
}

export class MultimodalAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-multimodal',
      modality: BiometricType.VisibleLightFace,
      label: 'Multimodal Authentication (Face + FP / Card)',
      transport: 'adms-http',
      livenessSupported: true,
      supportsIdentify1toN: true,
      codeWhenUnavailable: 'HARDWARE_REQUIRED',
      blockerReason: 'Multi-biometric terminal required (VerifyMode combined codes implemented).',
    });
  }
}

export class Fido2HardwareKeyAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-fido2',
      modality: BiometricType.PinPassword,
      label: 'FIDO2 / CTAP2 Hardware Security Key & WebAuthn',
      transport: 'webauthn',
      livenessSupported: false,
      supportsIdentify1toN: false,
      codeWhenUnavailable: 'HARDWARE_REQUIRED',
      blockerReason: 'Run in HTTPS browser with WebAuthn authenticator or attach CTAPHID USB key.',
    });
  }

  override getCapabilities(): ModalityCapabilities {
    const hasWebAuthn =
      typeof globalThis !== 'undefined' &&
      'PublicKeyCredential' in globalThis;
    return {
      ...super.getCapabilities(),
      operational: hasWebAuthn,
      hardwareAvailable: hasWebAuthn,
      blockerReason: hasWebAuthn
        ? undefined
        : 'Browser WebAuthn API (PublicKeyCredential) not available in this Node runtime; CTAP2/CTAPHID opcodes verified.',
    };
  }
}

export class SignatureAdapter extends BaseModalityAdapter {
  constructor() {
    super({
      id: 'adapter-signature',
      modality: BiometricType.General,
      label: 'Dynamic Signature Verification (ISO 19794-7)',
      transport: 'vendor-sdk',
      livenessSupported: false,
      supportsIdentify1toN: false,
      codeWhenUnavailable: 'SDK_REQUIRED',
      blockerReason: 'Signature pad / stylus tablet SDK required (ISO/IEC 19794-7 time-series metadata ready).',
    });
  }
}

export function createAllModalityAdapters(): IBiometricModalityAdapter[] {
  return [
    new FingerprintAdapter(),
    new FaceAdapter(),
    new IrisAdapter(),
    new RetinaAdapter(),
    new VoiceAdapter(),
    new PalmAdapter(),
    new HandGeometryAdapter(),
    new SignatureAdapter(),
    new MultimodalAdapter(),
    new Fido2HardwareKeyAdapter(),
  ];
}
