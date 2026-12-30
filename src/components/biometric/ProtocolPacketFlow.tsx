import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRightLeft, Cpu, Lock, Play, Server, Terminal } from 'lucide-react';

interface ProtocolDemo {
  id: 'adms' | 'tcp' | 'ctap2' | 'apdu';
  tab: string;
  title: string;
  requestLabel: string;
  requestFrame: string;
  responseLabel: string;
  responseFrame: string;
  note: string;
}

const PROTOCOL_DEMOS: ProtocolDemo[] = [
  {
    id: 'adms',
    tab: 'ADMS HTTP',
    title: 'ZKTeco / eSSL iClock Bidirectional Push',
    requestLabel: 'Server → Device (via GET /iclock/getrequest)',
    requestFrame: 'C:295:DATA UPDATE USERINFO PIN=101\tName=Alice\tPri=0\tCard=449912',
    responseLabel: 'Device → Server (POST /iclock/devicecmd)',
    responseFrame: 'ID=295&Return=0&CMD=DATA   |   ATTLOG: 101  2026-12-30 09:00:01  0  25',
    note: 'Verified ADMS op-code syntax; live loopback simulator tested in biometric.test.ts.',
  },
  {
    id: 'tcp',
    tab: 'TCP 4370',
    title: 'ZKTeco Binary Socket Protocol (Port 4370)',
    requestLabel: 'Client → Terminal (CMD_CONNECT = 1000 / 0x03E8)',
    requestFrame: '50 50 82 7D  08 00 00 00  E8 03  17 FC  00 00  00 00',
    responseLabel: 'Terminal → Client (CMD_ACK_OK = 2000 / 0x07D0)',
    responseFrame: 'Magic + Len + Cmd(2000) + CRC16(RFC1071) + SessionID + ReplyID',
    note: 'Verified 16-bit ones\'-complement checksum & fragmented stream deframing.',
  },
  {
    id: 'ctap2',
    tab: 'FIDO2 / CTAP2',
    title: 'CTAPHID USB Framing & CTAP2 CBOR Commands',
    requestLabel: 'Host → Key (0x06 CTAPHID_INIT / 0x10 CTAPHID_CBOR)',
    requestFrame: 'CID[4]=FFFFFFFF  CMD=0x86  BCNT=0x0008  NONCE[8]  PAD[49]',
    responseLabel: 'Key → Host (0x04 GET_INFO / 0x09 BIO_ENROLLMENT)',
    responseFrame: 'CTAP2_STATUS=0x00 (OK)  |  0x3B KEEPALIVE (~100ms while touching)',
    note: 'Official FIDO Alliance command bytes; physical security key required for live capture.',
  },
  {
    id: 'apdu',
    tab: 'ISO 7816 APDU',
    title: 'Smart Card / NFC Command & Response APDU',
    requestLabel: 'Reader → Card (SELECT INS = 0xA4)',
    requestFrame: 'CLA=00  INS=A4  P1=04  P2=00  Lc=04  DATA=[A0 00 00 00]',
    responseLabel: 'Card → Reader (Status Words SW1 SW2)',
    responseFrame: 'SW=9000 (Success)  |  6A82 (Not Found)  |  6982 (Auth Required)',
    note: 'Official ISO/IEC 7816-4 short APDU encoder/decoder & status word table.',
  },
];

export function ProtocolPacketFlow() {
  const reduced = Boolean(useReducedMotion());
  const [selectedId, setSelectedId] = useState<ProtocolDemo['id']>('adms');
  const [pulsePhase, setPulsePhase] = useState<'idle' | 'tx' | 'rx'>('idle');

  const current = PROTOCOL_DEMOS.find((p) => p.id === selectedId) ?? PROTOCOL_DEMOS[0];

  const triggerTrace = () => {
    setPulsePhase('tx');
    window.setTimeout(() => setPulsePhase('rx'), 700);
    window.setTimeout(() => setPulsePhase('idle'), 1600);
  };

  return (
    <section className="rounded-2xl border border-white/15 bg-forest-950 p-6 text-warmwhite shadow-xl sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
            <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Bidirectional Op-Code Trace (Educational Demo)
          </p>
          <h3 className="font-display text-xl font-bold text-warmwhite">
            Live Protocol Pipeline &amp; Verified Frame Inspector
          </h3>
        </div>

        <button
          type="button"
          onClick={triggerTrace}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:bg-limeaccent-300"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Animate Packet Trace
        </button>
      </div>

      {/* Protocol selector tabs */}
      <div role="tablist" aria-label="Biometric protocol inspector" className="mt-5 flex flex-wrap gap-2">
        {PROTOCOL_DEMOS.map((proto) => {
          const active = proto.id === selectedId;
          return (
            <button
              key={proto.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => {
                setSelectedId(proto.id);
                setPulsePhase('idle');
              }}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition ${
                active
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-white/15 bg-white/5 text-forest-100/80 hover:border-accent/45'
              }`}
            >
              {proto.tab}
            </button>
          );
        })}
      </div>

      {/* Animated bidirectional node diagram */}
      <div className="relative mt-7 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-primary/60 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Server className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-forest-100/65">Origin</p>
            <p className="text-xs font-semibold text-warmwhite">Biometric Engine</p>
          </div>
        </div>

        {/* Wire 1 */}
        <div className="relative flex h-6 w-full items-center justify-center md:w-20">
          <div className="h-px w-full bg-white/20" />
          {!reduced && (
            <motion.span
              aria-hidden="true"
              animate={
                pulsePhase === 'tx'
                  ? { x: [-34, 34], opacity: [0, 1, 0], scale: 1.3 }
                  : pulsePhase === 'rx'
                    ? { x: [34, -34], opacity: [0, 1, 0], scale: 1.3 }
                    : { x: [-30, 30], opacity: [0, 0.7, 0] }
              }
              transition={{ duration: pulsePhase === 'idle' ? 2.2 : 0.65, repeat: pulsePhase === 'idle' ? Infinity : 0 }}
              className={`absolute h-2.5 w-2.5 rounded-full ${
                pulsePhase === 'rx'
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                  : 'bg-accent shadow-[0_0_12px_rgba(200,241,105,0.9)]'
              }`}
            />
          )}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-accent/35 bg-primary/70 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-accent">Security Layer</p>
            <p className="text-xs font-semibold text-warmwhite">AES-256-GCM + RBAC</p>
          </div>
        </div>

        {/* Wire 2 */}
        <div className="relative flex h-6 w-full items-center justify-center md:w-20">
          <div className="h-px w-full bg-white/20" />
          {!reduced && (
            <motion.span
              aria-hidden="true"
              animate={
                pulsePhase === 'tx'
                  ? { x: [-34, 34], opacity: [0, 1, 0], scale: 1.3 }
                  : pulsePhase === 'rx'
                    ? { x: [34, -34], opacity: [0, 1, 0], scale: 1.3 }
                    : { x: [30, -30], opacity: [0, 0.7, 0] }
              }
              transition={{ duration: pulsePhase === 'idle' ? 2.2 : 0.65, repeat: pulsePhase === 'idle' ? Infinity : 0, delay: pulsePhase === 'idle' ? 0.8 : 0.15 }}
              className={`absolute h-2.5 w-2.5 rounded-full ${
                pulsePhase === 'rx'
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                  : 'bg-accent shadow-[0_0_12px_rgba(200,241,105,0.9)]'
              }`}
            />
          )}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-primary/60 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-forest-100/65">Edge Hardware</p>
            <p className="text-xs font-semibold text-warmwhite">{current.tab} Terminal</p>
          </div>
        </div>
      </div>

      {/* Exact verified frame cards */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div
          className={`rounded-xl border p-4 font-mono text-[11px] transition ${
            pulsePhase === 'tx' ? 'border-accent bg-accent/10' : 'border-white/10 bg-black/30'
          }`}
        >
          <p className="flex items-center gap-1.5 text-[10px] uppercase text-accent">
            <Terminal className="h-3 w-3" aria-hidden="true" />
            {current.requestLabel}
          </p>
          <p className="mt-2 break-all text-warmwhite">{current.requestFrame}</p>
        </div>

        <div
          className={`rounded-xl border p-4 font-mono text-[11px] transition ${
            pulsePhase === 'rx' ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/10 bg-black/30'
          }`}
        >
          <p className="flex items-center gap-1.5 text-[10px] uppercase text-emerald-300">
            <Terminal className="h-3 w-3" aria-hidden="true" />
            {current.responseLabel}
          </p>
          <p className="mt-2 break-all text-warmwhite">{current.responseFrame}</p>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-forest-100/65">
        {current.title} — {current.note}
      </p>
    </section>
  );
}
