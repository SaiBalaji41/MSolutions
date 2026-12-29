import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Fingerprint,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { AdminLayout } from './AdminLayout';

interface ModalityRow {
  id: string;
  label: string;
  modality: number;
  capabilities: {
    operational: boolean;
    hardwareAvailable: boolean;
    transport: string;
    livenessSupported: boolean;
    supportsIdentify1toN: boolean;
    blockerReason?: string;
  };
  health: {
    healthy: boolean;
    operational: boolean;
    reason?: string;
  };
}

interface ProtocolEntry {
  id: string;
  name: string;
  transport: string;
  status: string;
  notes: string;
}

interface AuditEntry {
  id: string;
  correlationId: string;
  actorId: string;
  action: string;
  outcome: string;
  timestamp: string;
}

const KNOWN_MODALITIES: ReadonlyArray<{ id: string; label: string; transport: string }> = [
  { id: 'adapter-fingerprint', label: 'Fingerprint Recognition', transport: 'adms-http' },
  { id: 'adapter-face', label: 'Facial Recognition', transport: 'adms-http' },
  { id: 'adapter-iris', label: 'Iris Recognition', transport: 'vendor-sdk' },
  { id: 'adapter-retina', label: 'Retina Recognition', transport: 'vendor-sdk' },
  { id: 'adapter-voice', label: 'Voice Recognition', transport: 'vendor-sdk' },
  { id: 'adapter-palm', label: 'Palm Print / Vein Recognition', transport: 'adms-http' },
  { id: 'adapter-hand-geometry', label: 'Hand Geometry Recognition', transport: 'vendor-sdk' },
  { id: 'adapter-multimodal', label: 'Multimodal (Face + FP / Card)', transport: 'adms-http' },
  { id: 'adapter-fido2', label: 'FIDO2 / CTAP2 / WebAuthn Key', transport: 'webauthn' },
];

export function AdminBiometricPage() {
  const [bridgeStatus, setBridgeStatus] = useState<'loading' | 'connected' | 'unavailable'>('loading');
  const [adapters, setAdapters] = useState<ModalityRow[]>([]);
  const [protocols, setProtocols] = useState<ProtocolEntry[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEntry[]>([]);
  const [actionMessage, setActionMessage] = useState<string>('');
  const [subjectId, setSubjectId] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const webAuthnAvailable =
    typeof window !== 'undefined' && 'PublicKeyCredential' in window;

  const refreshAll = useCallback(async () => {
    setBridgeStatus('loading');
    try {
      const healthRes = await fetch('/api/biometric/health');
      const ct = healthRes.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setBridgeStatus('unavailable');
        return;
      }
      const healthJson = (await healthRes.json()) as {
        ok?: boolean;
        data?: { adapters?: ModalityRow[] };
      };
      if (!healthRes.ok || !healthJson.ok) {
        setBridgeStatus('unavailable');
        return;
      }
      setAdapters(healthJson.data?.adapters ?? []);
      setBridgeStatus('connected');

      const [protoRes, auditRes] = await Promise.all([
        fetch('/api/biometric/protocols'),
        fetch('/api/biometric/audit?limit=15'),
      ]);
      if (protoRes.ok) {
        const pj = (await protoRes.json()) as { data?: { protocols?: ProtocolEntry[] } };
        setProtocols(pj.data?.protocols ?? []);
      }
      if (auditRes.ok) {
        const aj = (await auditRes.json()) as { data?: { events?: AuditEntry[] } };
        setAuditEvents(aj.data?.events ?? []);
      }
    } catch {
      setBridgeStatus('unavailable');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const healthRes = await fetch('/api/biometric/health');
        const ct = healthRes.headers.get('content-type') || '';
        if (!active) return;
        if (!ct.includes('application/json')) {
          setBridgeStatus('unavailable');
          return;
        }
        const healthJson = (await healthRes.json()) as {
          ok?: boolean;
          data?: { adapters?: ModalityRow[] };
        };
        if (!active) return;
        if (!healthRes.ok || !healthJson.ok) {
          setBridgeStatus('unavailable');
          return;
        }
        setAdapters(healthJson.data?.adapters ?? []);
        setBridgeStatus('connected');

        const [protoRes, auditRes] = await Promise.all([
          fetch('/api/biometric/protocols'),
          fetch('/api/biometric/audit?limit=15'),
        ]);
        if (!active) return;
        if (protoRes.ok) {
          const pj = (await protoRes.json()) as { data?: { protocols?: ProtocolEntry[] } };
          setProtocols(pj.data?.protocols ?? []);
        }
        if (auditRes.ok) {
          const aj = (await auditRes.json()) as { data?: { events?: AuditEntry[] } };
          setAuditEvents(aj.data?.events ?? []);
        }
      } catch {
        if (active) setBridgeStatus('unavailable');
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleEnroll = async () => {
    if (!subjectId.trim()) {
      setActionMessage('Enter a Subject ID before requesting enrollment.');
      return;
    }
    if (!consentChecked) {
      setActionMessage('Explicit user consent is required before biometric enrollment.');
      return;
    }
    setActionMessage('Processing enrollment request...');
    try {
      const res = await fetch('/api/biometric/enrollment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: subjectId.trim(),
          modality: 1,
          consentGranted: true,
          purpose: 'authentication',
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      setActionMessage(
        data.error || `Response ${res.status}: ${data.code || 'HARDWARE_REQUIRED'}`
      );
    } catch {
      setActionMessage('Device unavailable: local biometric bridge (/api/biometric/*) is not running.');
    }
  };

  const handleDiscover = async () => {
    setActionMessage('Scanning connected adapters for biometric hardware...');
    try {
      const res = await fetch('/api/biometric/devices/discover', { method: 'POST' });
      const data = (await res.json().catch(() => ({}))) as {
        data?: { devices?: unknown[] };
        error?: string;
      };
      if (!res.ok) {
        setActionMessage(data.error || 'Discovery unavailable.');
        return;
      }
      const count = data.data?.devices?.length ?? 0;
      setActionMessage(
        count > 0
          ? `Device detected: ${count} device(s) found.`
          : 'Hardware required: 0 physical biometric devices detected on this host.'
      );
    } catch {
      setActionMessage('Device unavailable: start the authenticated local biometric bridge service.');
    }
  };

  return (
    <AdminLayout title="Biometric Devices & Protocols">
      <div className="space-y-6">
        {/* Top Status Banner */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-accent">
              <Fingerprint className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                Universal Biometric Control Center
              </p>
              <h2 className="font-display text-xl font-bold text-primary">
                Bidirectional Device &amp; Protocol Engine
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Bridge state:{' '}
                <strong className="text-foreground">
                  {bridgeStatus === 'loading'
                    ? 'Connecting...'
                    : bridgeStatus === 'connected'
                      ? 'Connected'
                      : 'Hardware Required / Bridge Disconnected'}
                </strong>{' '}
                · Browser WebAuthn:{' '}
                <strong className="text-foreground">
                  {webAuthnAvailable ? 'Detected' : 'Unavailable'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDiscover}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-warmwhite hover:bg-secondary"
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Discover Devices
            </button>
            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-secondary"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh Health
            </button>
          </div>
        </div>

        {actionMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Modality Capability Matrix */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h3 className="font-display text-base font-bold text-primary">
            Supported Biometric Modalities (9 Independent Adapters)
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Never advertises a modality as operational unless hardware and approved SDK are live.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(adapters.length > 0
              ? adapters
              : KNOWN_MODALITIES.map((m) => ({
                  id: m.id,
                  label: m.label,
                  modality: 0,
                  capabilities: {
                    operational: m.id === 'adapter-fido2' && webAuthnAvailable,
                    hardwareAvailable: m.id === 'adapter-fido2' && webAuthnAvailable,
                    transport: m.transport,
                    livenessSupported: false,
                    supportsIdentify1toN: false,
                    blockerReason:
                      m.id === 'adapter-fido2' && webAuthnAvailable
                        ? undefined
                        : 'Hardware required — attach device or start local authenticated bridge.',
                  },
                  health: { healthy: false, operational: false },
                }))
            ).map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-border bg-background p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-primary">{row.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      row.capabilities.operational
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {row.capabilities.operational ? 'Ready' : 'Hardware Required'}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  Transport: {row.capabilities.transport}
                </p>
                {row.capabilities.blockerReason && (
                  <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                    {row.capabilities.blockerReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Enrollment & Verification Control (Honest — Never Fakes Auth) */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-secondary" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-primary">
                Consent-Gated Enrollment Request
              </h3>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label htmlFor="bio-subject-id" className="font-medium text-foreground">
                  Subject ID
                </label>
                <input
                  id="bio-subject-id"
                  type="text"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  placeholder="EMP-001"
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I confirm explicit informed user consent was collected before biometric
                  processing (DPDP Act 2023 principle).
                </span>
              </label>
              <button
                type="button"
                onClick={handleEnroll}
                className="rounded-lg bg-secondary px-4 py-2 text-xs font-semibold text-warmwhite hover:bg-primary"
              >
                Request Enrollment
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-primary">
                Security &amp; Privacy Controls
              </h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li>• Templates encrypted at rest with AES-256-GCM + random 12-byte IV &amp; key version.</li>
              <li>• Replay protection nonce cache &amp; sliding-window API rate limits enabled.</li>
              <li>• Raw biometric images, fingerprints, voice buffers &amp; PINs automatically redacted from logs.</li>
              <li>• Privileged device bridge binds locally (<code>127.0.0.1</code>) — never expose raw USB/TCP 4370 publicly.</li>
            </ul>
          </section>
        </div>

        {/* Protocols & Diagnostics */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-primary">
              Verified Protocol Registries &amp; Audit History
            </h3>
          </div>
          {protocols.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Start the local biometric bridge (`biometric-layer/api/biometricRouter.ts`) to inspect
              live protocol registry &amp; correlation-ID audit events. Supported standards:
              ZKTeco ADMS HTTP Push, TCP 4370 Binary, FIDO2/CTAP2.1, CTAPHID, ISO/IEC 7816-4 APDU.
            </p>
          ) : (
            <div className="mt-4 space-y-2 text-xs">
              {protocols.map((p) => (
                <div key={p.id} className="rounded-lg border border-border bg-background p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-primary">{p.name}</span>
                    <span className="font-mono text-[10px] text-secondary">{p.status}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{p.notes}</p>
                </div>
              ))}
            </div>
          )}

          {auditEvents.length > 0 && (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">Correlation</th>
                    <th className="py-2 pr-3">Action</th>
                    <th className="py-2">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {auditEvents.map((ev) => (
                    <tr key={ev.id} className="border-b border-border/60 font-mono text-[11px]">
                      <td className="py-2 pr-3">{ev.timestamp}</td>
                      <td className="py-2 pr-3">{ev.correlationId}</td>
                      <td className="py-2 pr-3">{ev.action}</td>
                      <td className="py-2">{ev.outcome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
export default AdminBiometricPage;
