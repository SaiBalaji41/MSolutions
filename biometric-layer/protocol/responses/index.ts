import crypto from 'node:crypto';

export type BiometricUiState =
  | 'device_detected'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'capturing'
  | 'processing'
  | 'verification_successful'
  | 'verification_failed'
  | 'device_unavailable'
  | 'unsupported_protocol'
  | 'hardware_required';

export interface BiometricApiResponse<T = unknown> {
  ok: boolean;
  correlationId: string;
  state?: BiometricUiState;
  code?: string;
  data?: T;
  error?: string;
  timestamp: string;
}

export function createCorrelationId(): string {
  return `bio_${crypto.randomBytes(6).toString('hex')}`;
}

export function okResponse<T>(data: T, correlationId = createCorrelationId(), state?: BiometricUiState): BiometricApiResponse<T> {
  return {
    ok: true,
    correlationId,
    state,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(
  code: string,
  error: string,
  state: BiometricUiState = 'device_unavailable',
  correlationId = createCorrelationId()
): BiometricApiResponse<never> {
  return {
    ok: false,
    correlationId,
    state,
    code,
    error,
    timestamp: new Date().toISOString(),
  };
}
