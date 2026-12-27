import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Layers, Shield, Sun, Grid3X3, Box, Cpu, ArrowRight } from 'lucide-react';
import { Container, Section } from '../ui/LayoutPrimitives';
import { Button } from '../ui/Button';
import { ROUTES } from '../../config/navigation';

interface PanelLayer {
  id: string;
  index: string;
  title: string;
  shortLabel: string;
  role: string;
  description: string;
  highlights: string[];
  icon: typeof Sun;
  surfaceClass: string;
  borderClass: string;
  /** Normalized offset (-1 to +1) multiplied by dynamic explosion factor */
  normOffset: number;
}

const PV_LAYERS: PanelLayer[] = [
  {
    id: 'glass',
    index: '01',
    title: 'Tempered Anti-Reflective Glass',
    shortLabel: 'AR Front Glass',
    role: 'Light Capture & Weather Shield',
    description:
      'Low-iron front glass treated with an anti-reflective layer helps maximize sunlight entering the cells while shielding against rain, dust, and typical outdoor wear.',
    highlights: [
      'Designed for high optical transmittance',
      'Smooth surface simplifies periodic cleaning',
      'Exact thickness depends on module datasheet',
    ],
    icon: Sun,
    surfaceClass: 'bg-gradient-to-br from-emerald-100/35 via-white/25 to-limeaccent-200/25',
    borderClass: 'border-white/55',
    normOffset: 1,
  },
  {
    id: 'eva-front',
    index: '02',
    title: 'Front EVA / POE Encapsulant',
    shortLabel: 'Encapsulant',
    role: 'Optical Bonding & Moisture Seal',
    description:
      'A transparent polymer film laminated above the cells cushions mechanical stress, blocks moisture ingress, and bonds the glass cleanly to the silicon matrix.',
    highlights: [
      'Helps protect delicate cell interconnections',
      'Resists yellowing under prolonged UV exposure',
      'EVA or POE choice varies by module tier',
    ],
    icon: Shield,
    surfaceClass: 'bg-gradient-to-br from-accent/25 via-emerald-200/15 to-white/10',
    borderClass: 'border-accent/45',
    normOffset: 0.5,
  },
  {
    id: 'cells',
    index: '03',
    title: 'Photovoltaic Cell Matrix',
    shortLabel: 'Solar Cells',
    role: 'DC Electricity Generation',
    description:
      'Interconnected silicon cells convert incoming daylight into direct current (DC). Fine busbars and ribbons collect charge efficiently across the module face.',
    highlights: [
      'Half-cut architectures reduce resistive losses',
      'Series-parallel strings improve shade tolerance',
      'Exact cell tech (e.g., Mono/TOPCon) verified per SKU',
    ],
    icon: Grid3X3,
    surfaceClass: 'bg-gradient-to-br from-[#0a231b] via-[#123d31] to-[#081913]',
    borderClass: 'border-accent/70',
    normOffset: 0,
  },
  {
    id: 'backsheet',
    index: '04',
    title: 'Insulating Backsheet / Rear Glass',
    shortLabel: 'Backsheet / Glass',
    role: 'Electrical Isolation & Rear Protection',
    description:
      'The rear barrier electrically isolates the live cell circuit and seals out humidity. Bifacial dual-glass designs substitute tempered rear glass for rear-side light capture.',
    highlights: [
      'Protects against rear moisture and thermal cycling',
      'Supports long-term insulation resistance',
      'Dual-glass option depends on selected panel',
    ],
    icon: Cpu,
    surfaceClass: 'bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950',
    borderClass: 'border-emerald-400/35',
    normOffset: -0.5,
  },
  {
    id: 'frame',
    index: '05',
    title: 'Anodized Aluminum Frame & Junction Box',
    shortLabel: 'Frame & J-Box',
    role: 'Structural Rigidity & Safe Wiring',
    description:
      'A precision-extruded aluminum perimeter supports mounting clamps and wind-load transfer, paired with a sealed junction box for protected DC output cabling.',
    highlights: [
      'Provides rigid attachment points to racking rails',
      'Corrosion-resistant anodized surface finish',
      'IP-rated junction box specs confirmed per model',
    ],
    icon: Box,
    surfaceClass: 'bg-gradient-to-br from-slate-300/30 via-slate-500/20 to-forest-900/70',
    borderClass: 'border-slate-300/50',
    normOffset: -1,
  },
];

interface LayerPlaneProps {
  layer: PanelLayer;
  isSelected: boolean;
  spreadPx: ReturnType<typeof useTransform<number, number>>;
  prefersReduced: boolean;
  onSelect: (id: string) => void;
}

function ExplodedLayerPlane({
  layer,
  isSelected,
  spreadPx,
  prefersReduced,
  onSelect,
}: LayerPlaneProps) {
  const z = useTransform(
    spreadPx,
    (s) => layer.normOffset * s + (isSelected ? 10 : 0)
  );

  return (
    <motion.button
      type="button"
      aria-label={`Inspect layer ${layer.index}: ${layer.title}`}
      onClick={() => onSelect(layer.id)}
      style={{
        z: prefersReduced ? layer.normOffset * 88 : z,
        transformStyle: 'preserve-3d',
      }}
      animate={{
        scale: isSelected ? 1.035 : 1,
        opacity: isSelected ? 1 : 0.82,
      }}
      transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 24 }}
      className={`absolute inset-0 overflow-hidden rounded-xl border-2 text-left transition-colors ${
        layer.surfaceClass
      } ${
        isSelected
          ? 'border-accent shadow-[0_0_32px_rgba(200,241,105,0.34)]'
          : `${layer.borderClass} hover:border-accent/80`
      }`}
    >
      {/* Crisp silicon cell matrix pattern */}
      {layer.id === 'cells' && (
        <div
          aria-hidden="true"
          className="grid h-full w-full grid-cols-4 grid-rows-6 gap-1.5 p-2.5"
        >
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="relative rounded-[2px] border border-accent/25 bg-gradient-to-br from-[#0f3644] via-[#134659] to-[#0a232e]"
            >
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
            </div>
          ))}
        </div>
      )}

      {/* Subtle optical sheen on front AR glass */}
      {layer.id === 'glass' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent"
        />
      )}

      {/* Extruded perimeter rim on aluminum frame */}
      {layer.id === 'frame' && (
        <div
          aria-hidden="true"
          className="absolute inset-3 rounded-lg border-4 border-slate-200/45"
        />
      )}

      <span className="sr-only">{layer.title}</span>
    </motion.button>
  );
}

export function SolarLayerInspector() {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>('cells');
  const [mode, setMode] = useState<'scroll' | 'exploded' | 'compact'>('scroll');
  const [tilt, setTilt] = useState<{ rx: number; rz: number }>({ rx: 56, rz: -36 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });

  // Scroll-driven spread distance (px from center to outer layer)
  const scrollSpread = useTransform(smoothScroll, [0.12, 0.45, 0.72, 0.92], [18, 102, 102, 32]);
  const lockedExploded = useTransform(smoothScroll, () => 104);
  const lockedCompact = useTransform(smoothScroll, () => 16);

  const activeSpread =
    mode === 'exploded' ? lockedExploded : mode === 'compact' ? lockedCompact : scrollSpread;

  const progressScaleX = useTransform(smoothScroll, [0.1, 0.85], [0, 1]);

  const activeLayer = PV_LAYERS.find((l) => l.id === activeId) ?? PV_LAYERS[2];
  const ActiveIcon = activeLayer.icon;

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(44, Math.min(68, 56 - ny * 16)),
      rz: Math.max(-52, Math.min(-18, -36 + nx * 24)),
    });
  };

  const resetStageTilt = () => setTilt({ rx: 56, rz: -36 });

  const handleSelectLayer = (id: string) => {
    setActiveId(id);
    if (mode === 'compact') setMode('exploded');
  };

  return (
    <div ref={sectionRef}>
      <Section
        tone="dark"
        spacing="lg"
        id="panel-anatomy"
        className="relative overflow-hidden bg-forest-950 text-warmwhite"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-1/2 h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-secondary/25 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-eco-grid bg-[size:48px_48px] opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_82%)]"
        />

        <Container className="relative z-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="type-eyebrow text-accent">Scroll-Linked 3D Anatomy</p>
              <h2 className="type-h1 mt-2 text-warmwhite">
                Engineered Layer by Layer. <span className="text-accent">Scroll to Inspect.</span>
              </h2>
              <p className="type-body mt-3 text-forest-100/80">
                Scroll through this section to separate the layers smoothly—or switch modes and
                click any layer to examine how a typical PV module operates.
              </p>
            </div>

            {/* 3-mode view toggle */}
            <div className="inline-flex w-fit items-center rounded-full border border-white/15 bg-primary/70 p-1">
              {(
                [
                  { id: 'scroll', label: 'Auto Scroll' },
                  { id: 'exploded', label: 'Explode' },
                  { id: 'compact', label: 'Compact' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition ${
                    mode === opt.id
                      ? 'bg-accent text-accent-foreground'
                      : 'text-forest-100/80 hover:text-warmwhite'
                  }`}
                >
                  {opt.id === 'exploded' && <Layers className="h-3 w-3" aria-hidden="true" />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scroll expansion indicator bar */}
          <div className="mt-6 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              style={{ scaleX: prefersReduced ? 1 : progressScaleX, transformOrigin: '0% 50%' }}
              className="h-full w-full bg-accent"
            />
          </div>

          {/* Layer selector tabs */}
          <div role="tablist" aria-label="Solar panel layers" className="mt-6 flex flex-wrap gap-2">
            {PV_LAYERS.map((layer) => {
              const selected = layer.id === activeId;
              return (
                <button
                  key={layer.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleSelectLayer(layer.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                    selected
                      ? 'border-accent bg-accent text-accent-foreground shadow-sm'
                      : 'border-white/15 bg-white/5 text-forest-100/85 hover:border-accent/45 hover:bg-white/10'
                  }`}
                >
                  <span className="mr-1.5 font-mono opacity-75">{layer.index}</span>
                  {layer.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Main interactive cutaway + detail card */}
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            <div
              onMouseMove={handleStageMove}
              onMouseLeave={resetStageTilt}
              className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-primary/40 p-6 backdrop-blur-sm sm:min-h-[460px] lg:col-span-6"
            >
              {/* Soft suspended floor shadow glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 h-28 w-60 rounded-full bg-accent/15 blur-3xl"
              />

              <div
                className="relative h-[210px] w-[210px] sm:h-[250px] sm:w-[250px]"
                style={{ perspective: '1300px' }}
              >
                <motion.div
                  className="relative h-full w-full"
                  animate={{
                    rotateX: tilt.rx,
                    rotateZ: tilt.rz,
                  }}
                  transition={
                    prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20 }
                  }
                  style={{
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Vertical corner alignment pins spanning Z-axis cleanly */}
                  {mode !== 'compact' &&
                    [
                      'left-0 top-0',
                      'right-0 top-0',
                      'left-0 bottom-0',
                      'right-0 bottom-0',
                    ].map((corner) => (
                      <div
                        key={corner}
                        aria-hidden="true"
                        style={{
                          width: '1px',
                          height: '188px',
                          transformOrigin: 'top center',
                          transform: 'translateZ(-94px) rotateX(-90deg)',
                        }}
                        className={`pointer-events-none absolute ${corner} bg-gradient-to-b from-accent/0 via-accent/40 to-accent/0`}
                      />
                    ))}

                  {PV_LAYERS.map((layer) => (
                    <ExplodedLayerPlane
                      key={layer.id}
                      layer={layer}
                      isSelected={layer.id === activeId}
                      spreadPx={activeSpread}
                      prefersReduced={prefersReduced}
                      onSelect={handleSelectLayer}
                    />
                  ))}
                </motion.div>
              </div>

              <span className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-wider text-forest-100/60">
                Scroll or move cursor · Click any layer
              </span>
              <span className="absolute right-4 top-3 rounded-full border border-white/15 bg-forest-950/75 px-2.5 py-1 font-mono text-[10px] text-accent">
                Layer {activeLayer.index} / 05
              </span>
            </div>

            <div className="lg:col-span-6">
              <motion.div
                key={activeLayer.id}
                initial={prefersReduced ? false : { opacity: 0.2, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26 }}
                className="rounded-2xl border border-white/15 bg-primary/70 p-6 shadow-lg backdrop-blur-xl sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/15 text-accent">
                    <ActiveIcon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                      Layer {activeLayer.index} • {activeLayer.role}
                    </p>
                    <h3 className="type-h2 mt-1 text-warmwhite">{activeLayer.title}</h3>
                  </div>
                </div>

                <p className="type-body mt-5 text-forest-100/85">{activeLayer.description}</p>

                <ul className="mt-5 space-y-2.5">
                  {activeLayer.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-forest-100/90">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-lg border border-dashed border-white/20 bg-forest-950/60 p-3 text-xs text-forest-100/70">
                  Illustrative PV module architecture — exact materials, glass thickness, cell type,
                  and warranty terms depend on the verified manufacturer datasheet.
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    to={ROUTES.products}
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  >
                    Browse Product Catalogue
                  </Button>
                  <Button
                    to={ROUTES.quote}
                    variant="outline"
                    size="md"
                    className="border-white/25 bg-white/5 text-warmwhite hover:border-accent/60 hover:bg-white/10"
                  >
                    Ask About Specifications
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
