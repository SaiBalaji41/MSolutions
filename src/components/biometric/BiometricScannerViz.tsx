import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Eye, Fingerprint, Hand, KeyRound, Mic, PenTool, ScanFace, ShieldAlert, ShieldCheck } from 'lucide-react';

export type VisualModalityKey =
  | 'adapter-fingerprint'
  | 'adapter-face'
  | 'adapter-iris'
  | 'adapter-retina'
  | 'adapter-voice'
  | 'adapter-palm'
  | 'adapter-hand-geometry'
  | 'adapter-multimodal'
  | 'adapter-fido2';

interface BiometricScannerVizProps {
  activeId: string;
  label: string;
  transport: string;
  operational: boolean;
  scanning: boolean;
}

const MODALITY_META: Record<string, { icon: typeof Fingerprint; code: string; spec: string }> = {
  'adapter-fingerprint': { icon: Fingerprint, code: 'BIO-TYPE 01', spec: 'Optical / Capacitive Ridge Matrix' },
  'adapter-face': { icon: ScanFace, code: 'BIO-TYPE 02 / 09', spec: 'IR + Visible-Light Depth Mesh' },
  'adapter-iris': { icon: Eye, code: 'BIO-TYPE 04', spec: 'Near-IR Radial Iris Pattern' },
  'adapter-retina': { icon: Eye, code: 'BIO-TYPE 05', spec: 'Optical Vascular Map (SDK)' },
  'adapter-voice': { icon: Mic, code: 'BIO-TYPE 03', spec: 'Acoustic Spectral Print' },
  'adapter-palm': { icon: Hand, code: 'BIO-TYPE 06 / 08', spec: 'Sub-Dermal Vein + Print Geometry' },
  'adapter-hand-geometry': { icon: Hand, code: 'BIO-TYPE 00', spec: '3D Silhouette Proportions (SDK)' },
  'adapter-signature': { icon: PenTool, code: 'ISO 19794-7', spec: 'Dynamic Pen Time-Series (X/Y/Pressure)' },
  'adapter-multimodal': { icon: ShieldCheck, code: 'MULTI-MODAL', spec: 'Fused Face + FP / Card Factor' },
  'adapter-fido2': { icon: KeyRound, code: 'FIDO2 / CTAP2', spec: 'Hardware Cryptographic Assertion' },
};

function FingerprintGraphic({ reduced, scanning }: { reduced: boolean; scanning: boolean }) {
  const radii = [16, 26, 36, 46, 56, 66];
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden="true">
      {radii.map((r, i) => (
        <motion.circle
          key={r}
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke={i % 2 === 0 ? '#c8f169' : '#34d399'}
          strokeWidth={i === 0 ? 2 : 1.6}
          strokeDasharray={`${r * 2.2} ${r * 0.9} ${r * 1.4} ${r * 0.6}`}
          strokeLinecap="round"
          initial={{ opacity: 0.25 }}
          animate={
            reduced
              ? { opacity: 0.7 }
              : {
                  opacity: scanning ? [0.35, 1, 0.35] : [0.28, 0.72, 0.28],
                  rotate: i % 2 === 0 ? [0, 360] : [360, 0],
                }
          }
          transition={{
            opacity: { duration: scanning ? 1.1 : 3.2, repeat: Infinity, delay: i * 0.14 },
            rotate: { duration: 28 + i * 6, repeat: Infinity, ease: 'linear' },
          }}
          style={{ originX: '90px', originY: '90px' }}
        />
      ))}
      <circle cx="90" cy="90" r="6" fill="#c8f169" opacity="0.85" />
    </svg>
  );
}

function FaceMeshGraphic({ reduced }: { reduced: boolean }) {
  const pts = [
    [62, 62], [118, 62], [90, 92], [70, 120], [110, 120],
    [90, 44], [48, 86], [132, 86], [90, 138], [58, 110], [122, 110],
  ];
  const edges = [
    [5, 0], [5, 1], [0, 2], [1, 2], [0, 6], [1, 7],
    [6, 9], [7, 10], [9, 3], [10, 4], [2, 3], [2, 4], [3, 8], [4, 8], [0, 1],
  ];
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden="true">
      <ellipse cx="90" cy="90" rx="46" ry="58" fill="none" stroke="#34d399" strokeWidth="1.2" strokeDasharray="5 4" opacity="0.55" />
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={pts[a][0]} y1={pts[a][1]}
          x2={pts[b][0]} y2={pts[b][1]}
          stroke="#c8f169" strokeWidth="0.9" opacity="0.45"
        />
      ))}
      {pts.map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx} cy={cy} r="2.8" fill="#c8f169"
          animate={reduced ? { opacity: 0.9 } : { opacity: [0.35, 1, 0.35], r: [2.4, 3.6, 2.4] }}
          transition={{ duration: 2.1, repeat: Infinity, delay: i * 0.12 }}
        />
      ))}
    </svg>
  );
}

function IrisGraphic({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden="true">
      <circle cx="90" cy="90" r="64" fill="none" stroke="#34d399" strokeWidth="1.5" opacity="0.45" />
      <motion.g
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        style={{ originX: '90px', originY: '90px' }}
      >
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i * Math.PI * 2) / 24;
          return (
            <line
              key={i}
              x1={90 + Math.cos(a) * 28}
              y1={90 + Math.sin(a) * 28}
              x2={90 + Math.cos(a) * 58}
              y2={90 + Math.sin(a) * 58}
              stroke={i % 3 === 0 ? '#c8f169' : '#34d399'}
              strokeWidth={i % 3 === 0 ? 1.8 : 0.9}
              opacity="0.7"
            />
          );
        })}
      </motion.g>
      <circle cx="90" cy="90" r="24" fill="#071a13" stroke="#c8f169" strokeWidth="2" />
      <motion.circle
        cx="90" cy="90" r="11" fill="#020b08" stroke="#34d399" strokeWidth="1.2"
        animate={reduced ? undefined : { r: [9.5, 13, 9.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function VoiceGraphic({ reduced }: { reduced: boolean }) {
  const heights = [26, 48, 72, 92, 60, 108, 84, 52, 96, 68, 44, 78, 34];
  return (
    <div className="flex h-44 w-48 items-center justify-center gap-1.5" aria-hidden="true">
      {heights.map((h, i) => (
        <motion.span
          key={i}
          className="w-2 rounded-full bg-gradient-to-t from-secondary via-emerald-400 to-accent"
          animate={
            reduced
              ? { height: h * 0.7 }
              : { height: [h * 0.35, h, h * 0.5, h * 0.85, h * 0.35] }
          }
          transition={{ duration: 1.5 + (i % 4) * 0.22, repeat: Infinity, delay: i * 0.07, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function PalmGraphic({ reduced }: { reduced: boolean }) {
  const veins = [
    'M90 144 Q88 106 90 48',
    'M90 120 Q70 98 54 64',
    'M90 116 Q112 96 126 62',
    'M90 126 Q66 118 42 96',
    'M90 128 Q114 116 138 98',
  ];
  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden="true">
      <rect x="42" y="34" width="96" height="114" rx="44" fill="none" stroke="#34d399" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.5" />
      {veins.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          fill="none"
          stroke={i === 0 ? '#c8f169' : '#34d399'}
          strokeWidth={i === 0 ? 2.4 : 1.6}
          strokeLinecap="round"
          strokeDasharray="120"
          initial={{ strokeDashoffset: 90, opacity: 0.45 }}
          animate={
            reduced
              ? { strokeDashoffset: 0, opacity: 0.85 }
              : { strokeDashoffset: [90, 0, 90], opacity: [0.4, 1, 0.4] }
          }
          transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </svg>
  );
}

function FidoKeyGraphic({ reduced }: { reduced: boolean }) {
  return (
    <div className="relative flex h-44 w-44 items-center justify-center" aria-hidden="true">
      <motion.div
        animate={reduced ? undefined : { scale: [1, 1.32, 1], opacity: [0.55, 0.08, 0.55] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute h-28 w-28 rounded-full border-2 border-accent"
      />
      <motion.div
        animate={reduced ? undefined : { scale: [1, 1.16, 1], opacity: [0.7, 0.25, 0.7] }}
        transition={{ duration: 2.2, repeat: Infinity, delay: 0.25, ease: 'easeInOut' }}
        className="absolute h-20 w-20 rounded-full border border-emerald-400"
      />
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/60 bg-forest-950/90 text-accent shadow-[0_0_28px_rgba(200,241,105,0.28)]">
        <KeyRound className="h-8 w-8" />
      </div>
    </div>
  );
}

export function BiometricScannerViz({
  activeId,
  label,
  transport,
  operational,
  scanning,
}: BiometricScannerVizProps) {
  const reduced = Boolean(useReducedMotion());
  const meta = MODALITY_META[activeId] ?? MODALITY_META['adapter-fingerprint'];
  const Icon = meta.icon;

  const renderGraphic = () => {
    if (activeId === 'adapter-face' || activeId === 'adapter-multimodal') {
      return <FaceMeshGraphic reduced={reduced} />;
    }
    if (activeId === 'adapter-iris' || activeId === 'adapter-retina') {
      return <IrisGraphic reduced={reduced} />;
    }
    if (activeId === 'adapter-voice') {
      return <VoiceGraphic reduced={reduced} />;
    }
    if (activeId === 'adapter-palm' || activeId === 'adapter-hand-geometry') {
      return <PalmGraphic reduced={reduced} />;
    }
    if (activeId === 'adapter-fido2') {
      return <FidoKeyGraphic reduced={reduced} />;
    }
    return <FingerprintGraphic reduced={reduced} scanning={scanning} />;
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-forest-950 p-6 text-warmwhite shadow-xl">
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-eco-grid bg-[size:32px_32px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_88%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
      />

      {/* Top bezel bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            {meta.code}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
            operational
              ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
              : 'border-amber-300/50 bg-amber-500/15 text-amber-200'
          }`}
        >
          {operational ? (
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          )}
          {operational ? 'LIVE SENSOR READY' : 'VISUALIZER • HARDWARE REQUIRED'}
        </span>
      </div>

      {/* Central scanner chamber */}
      <div className="relative z-10 my-5 flex min-h-[210px] items-center justify-center rounded-xl border border-accent/20 bg-primary/40 p-4 backdrop-blur-sm">
        {/* Corner tracking brackets */}
        {['left-3 top-3 border-l-2 border-t-2', 'right-3 top-3 border-r-2 border-t-2', 'left-3 bottom-3 border-l-2 border-b-2', 'right-3 bottom-3 border-r-2 border-b-2'].map(
          (pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute h-5 w-5 rounded-[2px] border-accent/70 ${pos}`}
            />
          )
        )}

        {/* Sweeping laser scanline */}
        {!reduced && activeId !== 'adapter-voice' && (
          <motion.div
            aria-hidden="true"
            animate={{ y: [-78, 78, -78] }}
            transition={{ duration: scanning ? 1.4 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-6 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent shadow-[0_0_16px_rgba(200,241,105,0.9)]"
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeId}
            initial={reduced ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            className="flex items-center justify-center"
          >
            {renderGraphic()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom telemetry bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <p className="font-display text-sm font-bold text-warmwhite">{label}</p>
          <p className="text-[11px] text-forest-100/70">{meta.spec}</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-primary/60 px-3 py-1.5 text-right font-mono text-[10px]">
          <p className="text-forest-100/60">TRANSPORT</p>
          <p className="font-semibold uppercase text-accent">{transport}</p>
        </div>
      </div>
    </div>
  );
}
