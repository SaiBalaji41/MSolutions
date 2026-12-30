import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Cpu,
  Eye,
  Fingerprint,
  Hand,
  KeyRound,
  Lock,
  Mic,
  PenTool,
  RefreshCw,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Tilt3DCard } from '../../components/Tilt3DCard';
import { BiometricScannerViz } from '../../components/biometric/BiometricScannerViz';
import { ProtocolPacketFlow } from '../../components/biometric/ProtocolPacketFlow';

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

const KNOWN_MODALITIES: ReadonlyArray<{
  id: string;
  label: string;
  transport: string;
  liveness: boolean;
  identify: boolean;
  icon: typeof Fingerprint;
  reason: string;
}> = [
  {
    id: 'adapter-fingerprint',
    label: 'Fingerprint Recognition',
    transport: 'adms-http',
    liveness: true,
    identify: true,
    icon: Fingerprint,
    reason: 'Physical fingerprint reader / ADMS terminal required (codec & simulator verified).',
  },
  {
    id: 'adapter-face',
    label: 'Facial Recognition',
    transport: 'adms-http',
    liveness: true,
    identify: true,
    icon: ScanFace,
    reason: 'Physical IR / visible-light face terminal required (BIODATA parser ready).',
  },
  {
    id: 'adapter-iris',
    label: 'Iris Recognition',
    transport: 'vendor-sdk',
    liveness: true,
    identify: true,
    icon: Eye,
    reason: 'Licensed iris camera SDK & hardware required.',
  },
  {
    id: 'adapter-retina',
    label: 'Retina Recognition',
    transport: 'vendor-sdk',
    liveness: true,
    identify: false,
    icon: Eye,
    reason: 'Specialized optical retina scanner & vendor SDK required.',
  },
  {
    id: 'adapter-voice',
    label: 'Voice Recognition',
    transport: 'vendor-sdk',
    liveness: true,
    identify: false,
    icon: Mic,
    reason: 'Approved speaker-verification engine & anti-spoofing SDK required.',
  },
  {
    id: 'adapter-palm',
    label: 'Palm Print / Vein',
    transport: 'adms-http',
    liveness: true,
    identify: true,
    icon: Hand,
    reason: 'Palm vein/print scanner hardware required (ADMS Type 6/8 ready).',
  },
  {
    id: 'adapter-hand-geometry',
    label: 'Hand Geometry',
    transport: 'vendor-sdk',
    liveness: false,
    identify: false,
    icon: Hand,
    reason: 'Vendor hand-geometry reader & SDK required.',
  },
  {
    id: 'adapter-signature',
    label: 'Dynamic Signature (ISO 19794-7)',
    transport: 'vendor-sdk',
    liveness: false,
    identify: false,
    icon: PenTool,
    reason: 'Signature pad / stylus SDK required (ISO/IEC 19794-7 metadata schema ready).',
  },
  {
    id: 'adapter-multimodal',
    label: 'Multimodal (Face + FP / Card)',
    transport: 'adms-http',
    liveness: true,
    identify: true,
    icon: ShieldCheck,
    reason: 'Multi-biometric terminal required (VerifyMode combined codes ready).',
  },
  {
    id: 'adapter-fido2',
    label: 'FIDO2 / CTAP2 / WebAuthn',
    transport: 'webauthn',
    liveness: false,
    identify: false,
    icon: KeyRound,
    reason: 'Requires HTTPS browser WebAuthn authenticator or USB CTAPHID key.',
  },
];

const SECURITY_PILLARS = [
  {
    title: 'AES-256-GCM at Rest',
    detail: 'Random 12-byte IV, auth tag & keyVersion rotation. Zero plaintext templates stored.',
    icon: Lock,
  },
  {
    title: 'Replay Protection',
    detail: 'TTL-bounded ReplayNonceCache rejects replayed device challenges automatically.',
    icon: ShieldCheck,
  },
  {
    title: 'Privacy Log Redaction',
    detail: 'Automatically masks templateData, rawImage, voice buffers, passwords & PINs.',
    icon: Eye,
  },
  {
    title: 'DPDP Act 2023 Consent',
    detail: 'Explicit informed consent required prior to enrollment with withdrawal/erasure hooks.',
    icon: KeyRound,
  },
] as const;

export function AdminBiometricPage() {
  const reduced = Boolean(useReducedMotion());
  const [bridgeStatus, setBridgeStatus] = useState<'loading' | 'connected' | 'unavailable'>('loading');
  const [adapters, setAdapters] = useState<ModalityRow[]>([]);
  const [protocols, setProtocols] = useState<ProtocolEntry[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEntry[]>([]);
  const [selectedId, setSelectedId] = useState<string>('adapter-fingerprint');
  const [actionMessage, setActionMessage] = useState<string>('');
  const [scanning, setScanning] = useState(false);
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

  const displayRows: ModalityRow[] =
    adapters.length > 0
      ? adapters
      : KNOWN_MODALITIES.map((m) => ({
          id: m.id,
          label: m.label,
          modality: 0,
          capabilities: {
            operational: m.id === 'adapter-fido2' && webAuthnAvailable,
            hardwareAvailable: m.id === 'adapter-fido2' && webAuthnAvailable,
            transport: m.transport,
            livenessSupported: m.liveness,
            supportsIdentify1toN: m.identify,
            blockerReason:
              m.id === 'adapter-fido2' && webAuthnAvailable ? undefined : m.reason,
          },
          health: { healthy: false, operational: false },
        }));

  const selectedRow = displayRows.find((r) => r.id === selectedId) ?? displayRows[0];
  const operationalCount = displayRows.filter((r) => r.capabilities.operational).length;

  const handleDiscover = async () => {
    setScanning(true);
    setActionMessage('Scanning connected adapters for biometric hardware...');
    try {
      const res = await fetch('/api/biometric/devices/discover', { method: 'POST' });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setActionMessage(
          'Device unavailable: local biometric bridge (/api/biometric/*) is not running on this static preview.'
        );
        return;
      }
      const data = (await res.json()) as { data?: { devices?: unknown[] }; error?: string };
      if (!res.ok) {
        setActionMessage(data.error || 'Discovery unavailable.');
        return;
      }
      const count = data.data?.devices?.length ?? 0;
      setActionMessage(
        count > 0
          ? `Device detected: ${count} biometric terminal(s) found.`
          : 'Hardware required: 0 physical biometric devices detected on this host.'
      );
    } catch {
      setActionMessage('Device unavailable: start the authenticated local biometric bridge service.');
    } finally {
      window.setTimeout(() => setScanning(false), 900);
    }
  };

  const handleEnroll = async () => {
    if (!subjectId.trim()) {
      setActionMessage('Enter a Subject ID before requesting enrollment.');
      return;
    }
    if (!consentChecked) {
      setActionMessage('Explicit user consent is required before biometric enrollment.');
      return;
    }
    setScanning(true);
    setActionMessage('Validating consent & contacting biometric enrollment API...');
    try {
      const res = await fetch('/api/biometric/enrollment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: subjectId.trim(),
          modality: selectedRow.modality || 1,
          consentGranted: true,
          purpose: 'authentication',
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setActionMessage(
          'Hardware required: local biometric bridge (/api/biometric/enrollment) is not active on this preview.'
        );
        return;
      }
      const data = (await res.json()) as { error?: string; code?: string };
      setActionMessage(
        data.error || `Response ${res.status}: ${data.code || 'HARDWARE_REQUIRED'}`
      );
    } catch {
      setActionMessage('Device unavailable: local biometric bridge (/api/biometric/*) is not running.');
    } finally {
      window.setTimeout(() => setScanning(false), 900);
    }
  };

  return (
    <AdminLayout title="Biometric Command Center" renderWhileUnconfigured={true}>
      <div className="space-y-6">
        {/* Flagship Dark Command Hero */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-3xl border border-primary/20 bg-forest-950 p-6 text-warmwhite shadow-xl sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-eco-grid bg-[size:42px_42px] opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_88%)]"
          />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-primary/75 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-accent">
                <span
                  className={`h-2 w-2 rounded-full ${
                    bridgeStatus === 'connected'
                      ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                      : 'animate-pulse bg-amber-300'
                  }`}
                  aria-hidden="true"
                />
                {bridgeStatus === 'loading'
                  ? 'Connecting to Bridge...'
                  : bridgeStatus === 'connected'
                    ? 'Local Bridge Connected'
                    : 'Preview Mode • Bridge Offline'}
              </div>
              <h2 className="type-h1 mt-3 text-warmwhite">
                Universal Biometric &amp; Op-Code Engine
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-forest-100/80">
                Inspect all 10 biometric modality adapters, explore verified bidirectional protocol
                frames, and test consent-gated enrollment without ever faking live hardware
                authentication.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDiscover}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-accent-foreground shadow-sm transition hover:bg-limeaccent-300"
              >
                <Activity className={`h-4 w-4 ${scanning ? 'animate-pulse' : ''}`} aria-hidden="true" />
                Discover Hardware
              </button>
              <button
                type="button"
                onClick={refreshAll}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-warmwhite transition hover:border-accent/60 hover:bg-white/10"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh Health
              </button>
            </div>
          </div>

          {/* KPI Telemetry Strip (100% factual values) */}
          <div className="relative z-10 mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 lg:grid-cols-4">
            {[
              { label: 'Modality Adapters', value: String(displayRows.length), sub: 'BioAPI 14-method contract' },
              { label: 'Verified Protocols', value: '5', sub: 'ADMS, TCP4370, CTAP2, HID, APDU' },
              { label: 'Hardware Ready', value: String(operationalCount), sub: webAuthnAvailable ? 'WebAuthn detected' : 'Attach sensor/bridge' },
              { label: 'Template Encryption', value: 'AES-256', sub: 'GCM + random 12-byte IV' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-white/10 bg-primary/55 px-4 py-3 backdrop-blur-sm"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-forest-100/65">
                  {kpi.label}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-accent">{kpi.value}</p>
                <p className="mt-0.5 text-[11px] text-forest-100/70">{kpi.sub}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {actionMessage && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 shadow-sm"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{actionMessage}</span>
          </motion.div>
        )}

        {/* Split Hero Workspace: Animated Hardware Scanner + Enrollment Control */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <BiometricScannerViz
              activeId={selectedRow.id}
              label={selectedRow.label}
              transport={selectedRow.capabilities.transport}
              operational={selectedRow.capabilities.operational}
              scanning={scanning}
            />
          </div>

          <section className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-accent">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                    Selected: {selectedRow.label}
                  </p>
                  <h3 className="font-display text-base font-bold text-primary">
                    Consent-Gated Enrollment
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-4 text-xs">
                <div>
                  <label htmlFor="bio-subject-id" className="font-semibold text-foreground">
                    Subject / Employee ID
                  </label>
                  <input
                    id="bio-subject-id"
                    type="text"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    placeholder="EMP-001"
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 accent-primary"
                  />
                  <span>
                    I confirm explicit informed user consent was collected before biometric
                    processing (DPDP Act 2023 principle).
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleEnroll}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-semibold text-warmwhite shadow-sm transition hover:bg-secondary"
                >
                  <Fingerprint className="h-4 w-4 text-accent" aria-hidden="true" />
                  Request Live Enrollment ({selectedRow.capabilities.transport})
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-primary/25 bg-background p-3 text-[11px] leading-relaxed text-muted-foreground">
              Honest guard: without an attached physical reader or approved SDK, enrollment returns{' '}
              <code>503 HARDWARE_REQUIRED</code> instead of simulating a fake biometric capture.
            </div>
          </section>
        </div>

        {/* Interactive 9-Modality Selector Grid with 3D Tilt */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-secondary">
                Click Any Card To Switch Live Visualizer
              </p>
              <h3 className="font-display text-lg font-bold text-primary">
                10 Independent Biometric Modality Adapters
              </h3>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayRows.map((row) => {
              const meta = KNOWN_MODALITIES.find((m) => m.id === row.id);
              const Icon = meta?.icon ?? Cpu;
              const isSelected = row.id === selectedRow.id;
              return (
                <Tilt3DCard key={row.id} maxTilt={6} glareOpacity={0.14} className="rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setSelectedId(row.id)}
                    className={`flex h-full w-full flex-col justify-between rounded-2xl border p-5 text-left transition ${
                      isSelected
                        ? 'border-accent bg-forest-950 text-warmwhite shadow-lg ring-2 ring-accent/40'
                        : 'border-border bg-surface text-foreground shadow-sm hover:border-secondary/50 hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            isSelected ? 'bg-accent text-accent-foreground' : 'bg-primary/10 text-primary'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                            row.capabilities.operational
                              ? 'bg-emerald-100 text-emerald-900'
                              : isSelected
                                ? 'bg-amber-400/20 text-amber-200'
                                : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {row.capabilities.operational ? 'Ready' : 'Hardware Req.'}
                        </span>
                      </div>

                      <h4
                        className={`mt-3 font-display text-sm font-bold ${
                          isSelected ? 'text-warmwhite' : 'text-primary'
                        }`}
                      >
                        {row.label}
                      </h4>
                      <p
                        className={`mt-1 text-[11px] leading-relaxed ${
                          isSelected ? 'text-forest-100/75' : 'text-muted-foreground'
                        }`}
                      >
                        {row.capabilities.blockerReason ?? 'Live capability detected.'}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10px]">
                      <span
                        className={`rounded-md px-2 py-0.5 ${
                          isSelected ? 'bg-white/10 text-accent' : 'bg-muted text-foreground'
                        }`}
                      >
                        {row.capabilities.transport}
                      </span>
                      {row.capabilities.livenessSupported && (
                        <span
                          className={`rounded-md px-2 py-0.5 ${
                            isSelected ? 'bg-emerald-500/20 text-emerald-200' : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          Liveness
                        </span>
                      )}
                      {row.capabilities.supportsIdentify1toN && (
                        <span
                          className={`rounded-md px-2 py-0.5 ${
                            isSelected ? 'bg-white/10 text-forest-100' : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          1:N
                        </span>
                      )}
                    </div>
                  </button>
                </Tilt3DCard>
              );
            })}
          </div>
        </section>

        {/* Animated Bidirectional Op-Code Pipeline */}
        <ProtocolPacketFlow />

        {/* Security & Privacy Pillars */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECURITY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-secondary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h4 className="mt-3 font-display text-sm font-bold text-primary">{pillar.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pillar.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Live Protocol Registry & Audit History */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-primary">
              Bridge Registry &amp; Correlation-ID Audit Log
            </h3>
          </div>
          {protocols.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Start the authenticated local bridge (<code>biometric-layer/api/biometricRouter.ts</code>)
              to stream live protocol registries and audit events.
            </p>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {protocols.map((p) => (
                <div key={p.id} className="rounded-xl border border-border bg-background p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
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
