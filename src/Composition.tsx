import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  interpolateColors,
  Easing,
  AbsoluteFill,
  Sequence,
  spring,
} from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// =============================================================================
export const compositionConfig = {
  id: 'AkbarBirbalJustice',
  durationInSeconds: 43,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PRE-GENERATED DATA (computed once, NOT during render)
// =============================================================================
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

const SNOW = Array.from({ length: 90 }, (_, i) => ({
  x: seededRandom(i + 1) * 1080,
  y: seededRandom(i + 101) * 1920,
  v: 2 + seededRandom(i + 201) * 4,
  r: 2 + seededRandom(i + 301) * 5,
  p: seededRandom(i + 401) * 6.28,
}));
const STARS = Array.from({ length: 45 }, (_, i) => ({
  x: seededRandom(i + 501) * 1080,
  y: seededRandom(i + 601) * 560,
  r: 1 + seededRandom(i + 701) * 2.2,
  p: seededRandom(i + 801) * 6.28,
}));
const GRAINS = Array.from({ length: 46 }, (_, i) => ({
  x: (seededRandom(i + 901) - 0.5) * 140,
  y: (seededRandom(i + 1001) - 0.5) * 16,
  c: i % 3 === 0 ? '#E8C24A' : '#F7F3E3',
}));
const ICE = [
  { x: 90, y: 1180, w: 150 },
  { x: 700, y: 960, w: 90 },
  { x: 880, y: 1450, w: 170 },
  { x: 200, y: 1650, w: 140 },
  { x: 640, y: 1760, w: 120 },
];

// =============================================================================
// SHARED CONSTANTS + HELPERS
// =============================================================================
const WX = 420; // washerman river position
const WY = 1330;
const WS = 1.2;
const LAMP = { x: 790, y: 668 };
const BR = { x: 600, y: 420 }; // branch rope point
const FIRE = { x: 600, y: 1520 };
const PEG = { x: 905, y: 1440 };
const AK = { x: 300, y: 1580, s: 1.1 }; // Akbar in courtyard
const BB = { x: 790, y: 1590, s: 1.1 }; // Birbal seated in courtyard
const FY = 1600; // court floor feet line

const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number) =>
  interpolate(f, i, o, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type CamP = { fx: number; fy: number; s: number; shake?: number };
const camAt = (f: number, keys: number[], fx: number[], fy: number[], s: number[], shake = 0): CamP => ({
  fx: ip(f, keys, fx, eio),
  fy: ip(f, keys, fy, eio),
  s: ip(f, keys, s, eio),
  shake,
});

// =============================================================================
// GRADIENT DEFS (shared by every SVG shot)
// =============================================================================
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="mistGrad">
      <stop offset="0%" stopColor="#C9E7F2" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#A9C8D9" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="fireGlow">
      <stop offset="0%" stopColor="#FFB45A" stopOpacity="0.85" />
      <stop offset="100%" stopColor="#FF9D42" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="lampGlow">
      <stop offset="0%" stopColor="#FFD477" stopOpacity="1" />
      <stop offset="35%" stopColor="#E8A84D" stopOpacity="0.55" />
      <stop offset="100%" stopColor="#E8A84D" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sunGlow">
      <stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.95" />
      <stop offset="100%" stopColor="#FFD477" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="riverBack" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3B7096" />
      <stop offset="100%" stopColor="#173650" />
    </linearGradient>
    <linearGradient id="riverFront" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2A5C82" stopOpacity="0.92" />
      <stop offset="100%" stopColor="#14304A" stopOpacity="0.97" />
    </linearGradient>
    <linearGradient id="dawnTint" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFB070" stopOpacity="0.55" />
      <stop offset="100%" stopColor="#FFB070" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#E9C48A" />
      <stop offset="100%" stopColor="#D6A66B" />
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#B68B62" />
      <stop offset="100%" stopColor="#8A6444" />
    </linearGradient>
    <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#BFE0E6" />
      <stop offset="100%" stopColor="#F0D9A9" />
    </linearGradient>
    <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8B6548" />
      <stop offset="100%" stopColor="#6C4C35" />
    </linearGradient>
    <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#CFE6EE" />
      <stop offset="100%" stopColor="#F4F6F5" />
    </linearGradient>
  </defs>
);

// =============================================================================
// CAMERA / OVERLAY UTILITIES
// =============================================================================
/** Camera: focus point + zoom + shake. Focus is clamped so the world never shows empty edges. */
const Shot: React.FC<{ cam: CamP; children: React.ReactNode }> = ({ cam, children }) => {
  const f = useCurrentFrame();
  const s = Math.max(1, cam.s);
  const sh = cam.shake ?? 0;
  const fx = clampN(cam.fx, 540 / s, 1080 - 540 / s);
  const fy = clampN(cam.fy, 960 / s, 1920 - 960 / s);
  const dx = (Math.sin(f * 2.7) + 0.5 * Math.sin(f * 5.1)) * sh;
  const dy = Math.cos(f * 3.3) * sh;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: '0 0',
          transform: `translate(${540 - fx * s + dx}px, ${960 - fy * s + dy}px) scale(${s})`,
        }}
      >
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: 'block', overflow: 'visible' }}>
          <Defs />
          {children}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(16,14,30,0.5) 100%)',
      pointerEvents: 'none',
    }}
  />
);

const Flash: React.FC<{ color: string; a: number }> = ({ color, a }) =>
  a > 0.001 ? <AbsoluteFill style={{ backgroundColor: color, opacity: a, pointerEvents: 'none' }} /> : null;

const TitleCard: React.FC<{
  lines: { t: string; size: number; color: string }[];
  start: number;
  end?: number;
  top: number;
}> = ({ lines, start, end = 99999, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - start, fps, config: { damping: 11, stiffness: 140, mass: 0.7 } });
  const op = ip(f, [start, start + 6, end - 10, end], [0, 1, 1, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: `${top}%`,
        textAlign: 'center',
        opacity: op,
        transform: `scale(${0.6 + 0.4 * sp})`,
      }}
    >
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            margin: 0,
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontWeight: 900,
            fontSize: l.size,
            color: l.color,
            letterSpacing: 3,
            lineHeight: 1.05,
            textShadow: '0 6px 0 rgba(60,30,10,0.55), 0 0 34px rgba(232,188,99,0.85)',
          }}
        >
          {l.t}
        </div>
      ))}
    </div>
  );
};

// =============================================================================
// ENVIRONMENT EFFECTS
// =============================================================================
const Snow: React.FC<{ count?: number; speed?: number; op?: number }> = ({ count = 70, speed = 1, op = 0.85 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {SNOW.slice(0, count).map((p, i) => {
        const y = ((p.y + f * p.v * speed) % 1980) - 30;
        const x = p.x + Math.sin(f * 0.04 + p.p) * 30 + f * 0.8 * speed;
        return (
          <circle
            key={i}
            cx={(((x % 1160) + 1160) % 1160) - 40}
            cy={y}
            r={p.r}
            fill="#F4F6F5"
            opacity={op * (0.5 + 0.5 * (p.r / 7))}
          />
        );
      })}
    </g>
  );
};

const Mist: React.FC<{ y: number; op?: number }> = ({ y, op = 0.3 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const cx = ((i * 300 + f * (0.6 + i * 0.2)) % 1500) - 200;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={y + (i % 3) * 40 - 40 + Math.sin(f * 0.03 + i) * 10}
            rx={280}
            ry={50}
            fill="url(#mistGrad)"
            opacity={op * (0.6 + 0.4 * Math.sin(f * 0.04 + i))}
          />
        );
      })}
    </g>
  );
};

const Breath: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 14) % 42) / 42;
        return (
          <circle key={i} cx={x + p * 60 + i * 4} cy={y - p * 50} r={10 + p * 28} fill="#FFFFFF" opacity={(1 - p) * 0.45} />
        );
      })}
    </g>
  );
};

const wavePath = (top: number, f: number, amp: number) => {
  let d = `M -120 ${top}`;
  for (let x = -120; x <= 1200; x += 40) {
    d += ` L ${x} ${top + Math.sin(x * 0.02 + f * 0.15) * amp + Math.sin(x * 0.05 - f * 0.1) * amp * 0.5}`;
  }
  return d;
};

// =============================================================================
// EXPRESSIONS + CHARACTER DESIGNS
// =============================================================================
type Ex = { brow: number; raise: number; curve: number; open: number; skew: number; eye: number };
const EX: Record<string, Ex> = {
  neutral: { brow: 0, raise: 0, curve: 0.2, open: 0, skew: 0, eye: 1 },
  proud: { brow: -3, raise: -3, curve: 0.6, open: 0, skew: 0, eye: 0.9 },
  serious: { brow: 12, raise: 0, curve: -0.1, open: 0, skew: 0, eye: 0.85 },
  suspicious: { brow: 16, raise: 2, curve: -0.2, open: 0, skew: 0.8, eye: 0.6 },
  worried: { brow: -18, raise: -4, curve: -0.6, open: 0, skew: 0, eye: 1.1 },
  hope: { brow: -12, raise: -8, curve: 0.3, open: 0, skew: 0, eye: 1.1 },
  shock: { brow: -8, raise: -16, curve: 0, open: 1, skew: 0, eye: 1.3 },
  sad: { brow: -22, raise: -2, curve: -0.9, open: 0, skew: 0, eye: 0.9 },
  smug: { brow: 10, raise: -2, curve: 0.5, open: 0, skew: -0.9, eye: 0.7 },
  confused: { brow: -6, raise: -12, curve: -0.3, open: 0.3, skew: 0.5, eye: 1.1 },
  realize: { brow: -10, raise: -10, curve: 0.1, open: 0.6, skew: 0, eye: 1.2 },
  smile: { brow: -4, raise: -4, curve: 0.9, open: 0, skew: 0, eye: 0.9 },
  happy: { brow: -8, raise: -8, curve: 1, open: 0.5, skew: 0, eye: 1 },
  calm: { brow: -3, raise: -3, curve: 0.7, open: 0, skew: -0.2, eye: 0.85 },
  freeze: { brow: -14, raise: -3, curve: -0.5, open: 0.4, skew: 0, eye: 1 },
  determined: { brow: 14, raise: 0, curve: -0.2, open: 0, skew: 0, eye: 0.85 },
};

type Kind = 'akbar' | 'birbal' | 'washer' | 'courtier' | 'messenger';
const CH: Record<
  Kind,
  { skin: string; robe: string; inner: string; pants: string; shoe: string; trim: string; hair: string; w: number; long: boolean; rx: number; ry: number }
> = {
  akbar: { skin: '#B97952', robe: '#8D283B', inner: '#F0E2C7', pants: '#F0E2C7', shoe: '#68402D', trim: '#E8BC63', hair: '#2B1D18', w: 1.12, long: true, rx: 66, ry: 74 },
  birbal: { skin: '#B97853', robe: '#D6A747', inner: '#E8DCC5', pants: '#E8DCC5', shoe: '#76503A', trim: '#315C49', hair: '#211A18', w: 0.92, long: false, rx: 54, ry: 80 },
  washer: { skin: '#A96E4B', robe: '#80634B', inner: '#D8C8A8', pants: '#594638', shoe: '#4A3A2E', trim: '#594638', hair: '#211A18', w: 0.84, long: false, rx: 52, ry: 72 },
  courtier: { skin: '#B77B55', robe: '#4B315C', inner: '#E9DCC7', pants: '#E9DCC7', shoe: '#3A2A40', trim: '#B88B43', hair: '#211A18', w: 1.0, long: true, rx: 52, ry: 76 },
  messenger: { skin: '#B77C56', robe: '#9A704D', inner: '#E8DCC5', pants: '#5A4032', shoe: '#5A4032', trim: '#5A4032', hair: '#211A18', w: 0.92, long: false, rx: 58, ry: 70 },
};

const MB = 'M 0 -531 Q -26 -543 -54 -522 Q -34 -509 -8 -518 Q 0 -521 8 -518 Q 34 -509 54 -522 Q 26 -543 0 -531 Z';
const MP = 'M 0 -533 Q -30 -535 -66 -514 Q -32 -523 0 -522 Q 32 -523 66 -514 Q 30 -535 0 -533 Z';
const MOUS: Record<Kind, { d: string; sc: number }> = {
  akbar: { d: MB, sc: 1.1 },
  birbal: { d: MB, sc: 0.85 },
  washer: { d: MB, sc: 0.55 },
  courtier: { d: MP, sc: 1 },
  messenger: { d: MB, sc: 0.55 },
};

/** Headwear drawn relative to head top (y = 0 at top of the head). */
const Headwear: React.FC<{ kind: Kind; top: number }> = ({ kind, top }) => (
  <g transform={`translate(0,${top})`}>
    {kind === 'akbar' && (
      <>
        <ellipse cx={0} cy={-6} rx={82} ry={44} fill="#D9A84D" />
        <path d="M -78 -2 Q -40 -74 22 -68 Q 78 -58 82 -2 Q 40 -34 -8 -26 Q -50 -20 -78 -2 Z" fill="#E7BC63" />
        <path d="M -66 -14 Q -6 24 76 -12" stroke="#B9892F" strokeWidth={6} fill="none" />
        <path d="M -72 6 Q -4 44 80 4" stroke="#B9892F" strokeWidth={5} fill="none" />
        <path d="M -80 18 Q 0 44 80 18 L 80 30 Q 0 56 -80 30 Z" fill="#E8BC63" />
        <circle cx={0} cy={30} r={13} fill="#3D7890" stroke="#E8BC63" strokeWidth={4} />
        <path d="M 8 -62 Q 26 -108 46 -72 Q 28 -70 8 -62 Z" fill="#E8BC63" />
      </>
    )}
    {kind === 'birbal' && (
      <>
        <ellipse cx={0} cy={-4} rx={68} ry={42} fill="#E8DCC5" />
        <path d="M -62 -12 Q -10 30 64 -10" stroke="#C9BA98" strokeWidth={5} fill="none" />
        <path d="M -66 4 Q 0 40 66 4" stroke="#C9BA98" strokeWidth={5} fill="none" />
        <path d="M -66 16 Q 0 40 66 16 L 66 28 Q 0 52 -66 28 Z" fill="#315C49" />
        <path d="M 52 -2 Q 82 20 70 52 Q 64 28 44 14 Z" fill="#E8DCC5" />
      </>
    )}
    {kind === 'courtier' && (
      <>
        <ellipse cx={0} cy={-8} rx={66} ry={44} fill="#68456F" />
        <path d="M -34 -30 Q 0 -96 34 -30 Z" fill="#7A5482" />
        <path d="M -62 -6 Q 0 34 62 -6" stroke="#4B315C" strokeWidth={6} fill="none" />
        <path d="M -66 14 Q 0 42 66 14 L 66 26 Q 0 54 -66 26 Z" fill="#B88B43" />
        <circle cx={0} cy={28} r={9} fill="#E8BC63" />
      </>
    )}
    {kind === 'washer' && (
      <>
        <path d="M -54 34 Q -62 -14 -32 -32 Q 0 -48 32 -32 Q 62 -14 54 34 Q 40 8 0 6 Q -40 8 -54 34 Z" fill="#211A18" />
        <circle cx={-26} cy={-34} r={12} fill="#211A18" />
        <circle cx={20} cy={-40} r={13} fill="#211A18" />
        <circle cx={44} cy={-22} r={10} fill="#211A18" />
      </>
    )}
    {kind === 'messenger' && (
      <>
        <ellipse cx={0} cy={0} rx={62} ry={34} fill="#E8DCC5" />
        <path d="M 20 8 Q 74 22 80 74 Q 56 40 24 34 Z" fill="#D9CCB0" />
        <path d="M -60 20 Q 0 44 60 20 L 60 28 Q 0 52 -60 28 Z" fill="#9A704D" />
      </>
    )}
  </g>
);

interface PersonP {
  kind: Kind;
  x: number;
  y: number;
  s?: number;
  expr?: string;
  expr2?: string;
  mix?: number;
  armL?: number; // screen-left arm: positive = raised outward
  armR?: number; // screen-right arm
  seat?: number; // 0 standing -> 1 seated cross-legged
  bow?: number;
  tilt?: number;
  lookX?: number;
  lookY?: number;
  shiver?: number;
  walk?: number; // walk phase (undefined = standing)
  slump?: number;
}

/** Reusable expressive SVG character. Feet origin at (x, y). */
const Person: React.FC<PersonP> = (p) => {
  const f = useCurrentFrame();
  const { kind, x, y, s = 1, expr = 'neutral', expr2, mix = 0, armL = -6, armR = -6 } = p;
  const { seat = 0, bow = 0, tilt = 0, lookX = 0, lookY = 0, shiver = 0, walk, slump = 0 } = p;
  const c = CH[kind];
  const a = EX[expr];
  const b = EX[expr2 ?? expr];
  const ex = (k: keyof Ex) => a[k] + (b[k] - a[k]) * mix;
  const sx = shiver ? Math.sin(f * 2.9) * shiver : 0;
  const sy = shiver ? Math.cos(f * 3.7) * shiver * 0.4 : 0;
  const blink = f % 96 > 91 ? 0.12 : 1;
  const breathe = Math.sin(f * 0.12) * 2.5;
  const gait = walk === undefined ? 0 : Math.sin(walk);
  const bob = walk === undefined ? 0 : -Math.abs(Math.cos(walk)) * 9;
  const seatDy = 200 * seat;
  const hipY = -260 + seatDy;
  const legScale = (260 - seatDy) / 260;
  const hem = -262 + (c.long ? 172 : 72) * (1 - seat);
  const hw = c.long ? 104 : 90;
  const headDy = slump * 30 + bow * 34;
  const eyeR = ex('eye');
  const brow = ex('brow');
  const raise = ex('raise');
  const curve = ex('curve');
  const open = ex('open');
  const skew = ex('skew');
  const ey = -552;
  const my = -500;
  const top = -556 - c.ry;
  const m = MOUS[kind];
  const trimmed = kind === 'akbar' || kind === 'courtier';

  const arm = (sd: -1 | 1, ang: number) => (
    <g transform={`translate(${sd * 82 * c.w},-452) rotate(${-sd * ang})`}>
      <rect x={-19} y={-6} width={38} height={128} rx={19} fill={c.robe} />
      {kind === 'akbar' && <rect x={-20} y={104} width={40} height={11} fill={c.trim} />}
      <rect x={-14} y={112} width={28} height={58} rx={14} fill={c.skin} />
      <circle cy={182} r={21} fill={c.skin} />
      <circle r={25} fill={c.robe} />
    </g>
  );

  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={18} fill="rgba(0,0,0,0.25)" />
      {/* legs */}
      <g transform={`translate(0,${hipY}) scale(1,${legScale}) translate(0,260)`}>
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`rotate(${sd * gait * 20} ${sd * 34} -260)`}>
            <rect x={sd * 34 - 21} y={-262} width={42} height={236} rx={20} fill={c.pants} />
            <ellipse cx={sd * 34 + sd * 6} cy={-12} rx={32} ry={16} fill={c.shoe} />
          </g>
        ))}
      </g>
      {/* crossed legs when seated */}
      {seat > 0.05 && (
        <g opacity={seat * seat}>
          <ellipse cx={0} cy={-48} rx={140} ry={50} fill={c.long ? c.robe : c.pants} />
          <ellipse cx={-70} cy={-22} rx={34} ry={14} fill={c.shoe} />
          <ellipse cx={70} cy={-22} rx={34} ry={14} fill={c.shoe} />
        </g>
      )}
      {/* upper body */}
      <g transform={`translate(${sx},${seatDy + sy + breathe * 0.3})`}>
        <g transform={`translate(0,-262) scale(1,${1 - 0.1 * bow}) translate(0,262)`}>
          <g transform={`scale(${c.w} 1)`}>
            <path d={`M -80 -266 L 80 -266 L ${hw} ${hem} L ${-hw} ${hem} Z`} fill={c.robe} />
            {trimmed && <rect x={-hw} y={hem - 10} width={2 * hw} height={12} fill={c.trim} />}
            <path d="M -88 -470 Q -94 -370 -74 -262 L 74 -262 Q 94 -370 88 -470 Q 0 -500 -88 -470 Z" fill={c.robe} />
            {kind === 'akbar' && (
              <>
                <path d="M -34 -482 L 0 -392 L 34 -482 Z" fill={c.inner} />
                <rect x={-40} y={-470} width={9} height={208} fill={c.trim} />
                <rect x={31} y={-470} width={9} height={208} fill={c.trim} />
                <path d="M -42 -468 Q 0 -404 42 -468" stroke={c.trim} strokeWidth={8} fill="none" />
                <circle cx={0} cy={-418} r={9} fill="#3D7890" stroke={c.trim} strokeWidth={3} />
              </>
            )}
            {kind === 'birbal' && (
              <>
                <path d="M -88 -468 L -30 -472 L -22 -272 L -74 -266 Q -94 -370 -88 -468 Z" fill="#315C49" />
                <path d="M 88 -468 L 30 -472 L 22 -272 L 74 -266 Q 94 -370 88 -468 Z" fill="#315C49" />
                <rect x={-76} y={-292} width={152} height={14} fill="#76503A" />
              </>
            )}
            {kind === 'courtier' && (
              <>
                <path d="M -34 -482 L 0 -400 L 34 -482 Z" fill={c.inner} />
                <rect x={-78} y={-302} width={156} height={26} fill="#B88B43" />
                <circle cx={0} cy={-289} r={11} fill="#E8BC63" />
              </>
            )}
            {kind === 'washer' && (
              <>
                <path d="M -22 -482 L 0 -430 L 22 -482 Z" fill={c.skin} />
                <rect x={-76} y={-298} width={152} height={20} fill={c.inner} />
              </>
            )}
            {kind === 'messenger' && <rect x={-76} y={-296} width={152} height={16} fill="#3E2A20" />}
          </g>
          {arm(-1, armL)}
          {arm(1, armR)}
          {/* head */}
          <g transform={`translate(${lookX * 2},${headDy}) rotate(${tilt} 0 -480)`}>
            <rect x={-20} y={-500} width={40} height={36} fill={c.skin} />
            <rect x={-20} y={-500} width={40} height={36} fill="rgba(0,0,0,0.15)" />
            <circle cx={-c.rx + 2} cy={-552} r={14} fill={c.skin} />
            <circle cx={c.rx - 2} cy={-552} r={14} fill={c.skin} />
            <ellipse cx={0} cy={-556} rx={c.rx} ry={c.ry} fill={c.skin} />
            <Headwear kind={kind} top={top} />
            {kind === 'washer' && <ellipse cx={0} cy={-506} rx={36} ry={22} fill="#211A18" opacity={0.2} />}
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <ellipse cx={sd * 27} cy={ey} rx={15} ry={Math.max(1.5, 17 * eyeR * blink)} fill="#F8F2E8" stroke="#2A1A12" strokeWidth={2} />
                {blink > 0.5 && <circle cx={sd * 27 + lookX * 5} cy={ey + lookY * 3.5} r={7.5} fill="#34231C" />}
                {blink > 0.5 && <circle cx={sd * 27 + lookX * 5 + 2.5} cy={ey + lookY * 3.5 - 3} r={2.2} fill="#FFFFFF" />}
                <g transform={`translate(${sd * 27},${ey - 26 + raise}) rotate(${-sd * brow})`}>
                  <rect x={-18} y={-4} width={36} height={kind === 'akbar' ? 10 : 8} rx={4} fill={c.hair} />
                </g>
              </g>
            ))}
            <path
              d={`M -3 ${ey + 4} Q ${kind === 'akbar' ? 22 : 14} ${ey + 36} -4 ${ey + 40}`}
              stroke="rgba(70,35,20,0.55)"
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
            <g transform={`translate(0,-530) scale(${m.sc}) translate(0,530)`}>
              <path d={m.d} fill="#1B1210" />
            </g>
            {open > 0.2 && <ellipse cx={0} cy={my + 8} rx={8 + open * 8} ry={4 + open * 9} fill="#4A1A1A" />}
            <path
              d={`M -22 ${my - curve * 10 + skew * 8} Q 0 ${my + curve * 18} 22 ${my - curve * 10 - skew * 8}`}
              stroke="#3A1D17"
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </g>
  );
};

// =============================================================================
// PROPS
// =============================================================================
const GoldBag: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={64} rx={64} ry={12} fill="rgba(0,0,0,0.25)" />
    {[-18, 6, 24].map((cx, i) => (
      <circle key={i} cx={cx} cy={-70 - (i % 2) * 6} r={15} fill="#E8BC63" stroke="#B88B43" strokeWidth={4} />
    ))}
    <path d="M -60 56 Q -76 -10 -34 -34 L 34 -34 Q 76 -10 60 56 Q 0 74 -60 56 Z" fill="#9B7043" stroke="#5E3F22" strokeWidth={5} />
    <path d="M -34 -34 Q -20 -58 -30 -66 L 30 -66 Q 20 -58 34 -34 Z" fill="#8A6038" stroke="#5E3F22" strokeWidth={4} />
    <rect x={-40} y={-42} width={80} height={13} rx={6} fill="#E8BC63" />
    <path d="M 30 -30 Q 50 -10 40 10" stroke="#E8BC63" strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={40} cy={12} r={7} fill="#E8BC63" />
  </g>
);

const Lamp: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const fl = 1 + Math.sin(f * 0.4) * 0.06 + Math.sin(f * 0.9) * 0.04;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-26} r={150 * fl} fill="url(#lampGlow)" />
      <path d="M -34 0 Q -30 24 0 28 Q 30 24 34 0 Z" fill="#B8863A" stroke="#7A5A28" strokeWidth={3} />
      <path d="M 34 2 Q 52 -2 56 -12 Q 44 -2 34 -4 Z" fill="#B8863A" />
      <path d={`M -10 -4 Q -15 -26 0 ${-52 * fl} Q 15 -26 10 -4 Z`} fill="#E8A84D" />
      <path d={`M -5 -4 Q -8 -20 0 ${-34 * fl} Q 8 -20 5 -4 Z`} fill="#FFD477" />
    </g>
  );
};

const Fire: React.FC<{ x: number; y: number; lit?: number }> = ({ x, y, lit = 1 }) => {
  const f = useCurrentFrame();
  const fl = (k: number) => Math.sin(f * 0.6 + k) * 6 * lit;
  const h = 110 * lit;
  return (
    <g transform={`translate(${x},${y})`}>
      {lit > 0.02 && <circle cx={0} cy={-50} r={190 * lit} fill="url(#fireGlow)" opacity={0.6 + 0.2 * Math.sin(f * 0.5)} />}
      <rect x={-72} y={-14} width={144} height={22} rx={10} fill="#5A3B2A" transform="rotate(8)" />
      <rect x={-72} y={-14} width={144} height={22} rx={10} fill="#4A2F20" transform="rotate(-8)" />
      {lit > 0.02 && (
        <>
          <path d={`M -44 -8 Q -50 ${-h * 0.55} ${fl(0)} ${-h} Q 50 ${-h * 0.55} 44 -8 Z`} fill="#FF9D42" />
          <path d={`M -62 -6 Q -62 ${-h * 0.3} ${-40 + fl(2)} ${-h * 0.55} Q -26 ${-h * 0.3} -20 -6 Z`} fill="#FF9D42" />
          <path d={`M 62 -6 Q 62 ${-h * 0.3} ${40 + fl(3)} ${-h * 0.5} Q 26 ${-h * 0.3} 20 -6 Z`} fill="#FF9D42" />
          <path d={`M -24 -8 Q -28 ${-h * 0.4} ${fl(1) * 0.7} ${-h * 0.72} Q 28 ${-h * 0.4} 24 -8 Z`} fill="#FFD477" />
          {[0, 1, 2, 3].map((i) => {
            const t = ((f * 1.6 + i * 35) % 140) / 140;
            return <circle key={i} cx={Math.sin(t * 6 + i) * 18} cy={-h - t * 160} r={14 + t * 34} fill="#9A9AA8" opacity={(1 - t) * 0.35 * lit} />;
          })}
        </>
      )}
    </g>
  );
};

const Pot: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M -92 -56 L 0 -170 L 92 -56" stroke="#CDB98A" strokeWidth={5} fill="none" strokeLinejoin="round" />
    <circle cx={0} cy={-170} r={8} fill="#CDB98A" />
    <path d="M -92 -56 Q -116 60 -62 102 Q 0 118 62 102 Q 116 60 92 -56 Z" fill="#98704D" stroke="#5B3D27" strokeWidth={6} />
    <path d="M -80 10 Q 0 34 80 10" stroke="#7A5539" strokeWidth={5} fill="none" />
    <path d="M -70 40 Q -60 76 -30 92" stroke="rgba(255,220,170,0.35)" strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-56} rx={98} ry={26} fill="#7A5539" stroke="#5B3D27" strokeWidth={6} />
    <ellipse cx={0} cy={-54} rx={82} ry={17} fill="#4B3322" />
    <ellipse cx={0} cy={-58} rx={78} ry={13} fill="#F1EDDD" />
    {GRAINS.map((g, i) => (
      <circle key={i} cx={g.x} cy={-58 + g.y} r={3.4} fill={g.c} />
    ))}
  </g>
);

const Tree: React.FC = () => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.05) * 4;
  return (
    <g>
      <path d="M 900 1640 Q 930 1000 930 560 Q 932 400 950 300 L 1020 300 Q 1000 420 1004 560 Q 1010 1100 1050 1640 Z" fill="#5A3B2A" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${945 + i * 30} 1500 Q ${955 + i * 25} 1000 ${962 + i * 20} 600`} stroke="#3E281C" strokeWidth={6} fill="none" opacity={0.6} />
      ))}
      <path d="M 940 500 Q 800 430 500 408 L 480 428 Q 790 460 944 566 Z" fill="#5A3B2A" stroke="#3E281C" strokeWidth={4} />
      <path d="M 500 410 Q 470 400 450 380" stroke="#5A3B2A" strokeWidth={10} fill="none" strokeLinecap="round" />
      <g transform={`translate(${sway},0)`}>
        {[
          [960, 250, 150, '#496B43'],
          [1060, 300, 120, '#3D5C38'],
          [860, 320, 110, '#587A4E'],
          [1000, 150, 120, '#496B43'],
          [900, 200, 100, '#3D5C38'],
        ].map(([cx, cy, r, col], i) => (
          <circle key={i} cx={cx as number} cy={cy as number} r={r as number} fill={col as string} />
        ))}
        {[
          [520, 430],
          [560, 444],
          [700, 446],
          [800, 466],
        ].map(([cx, cy], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx={16} ry={9} fill="#496B43" />
        ))}
      </g>
    </g>
  );
};

// =============================================================================
// LOCATIONS
// =============================================================================
const Silhouette: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} fill="#604936" opacity={0.55}>
    <ellipse cx={0} cy={-120} rx={22} ry={26} />
    <path d="M -34 0 L -24 -100 L 24 -100 L 34 0 Z" />
  </g>
);

const CourtBG: React.FC = () => {
  const f = useCurrentFrame();
  const shimmer = 0.1 + Math.sin(f * 0.06) * 0.03;
  const arches = [150, 540, 930];
  return (
    <g>
      <rect x={-120} y={-120} width={1320} height={1160} fill="url(#wallGrad)" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={i * 100} cy={300} r={22} fill="#C99A5E" opacity={0.6} />
      ))}
      <rect x={-120} y={380} width={1320} height={40} fill="#C99A5E" />
      <rect x={-120} y={380} width={1320} height={8} fill="#E8BC63" />
      {arches.map((cx, i) => (
        <g key={i}>
          <path
            d={`M ${cx - 130} 1010 V 640 Q ${cx - 130} 440 ${cx} 440 Q ${cx + 130} 440 ${cx + 130} 640 V 1010 Z`}
            fill={i === 1 ? '#7D2A38' : 'url(#winSky)'}
            stroke="#E8BC63"
            strokeWidth={10}
          />
          {i !== 1 && (
            <g stroke="#C9A872" strokeWidth={3} opacity={0.8}>
              {[-80, -40, 0, 40, 80].map((d) => (
                <line key={d} x1={cx + d} y1={500} x2={cx + d} y2={1010} />
              ))}
              {[700, 800, 900].map((yy) => (
                <line key={yy} x1={cx - 130} y1={yy} x2={cx + 130} y2={yy} />
              ))}
            </g>
          )}
        </g>
      ))}
      {[282, 670].map((px) => (
        <g key={px}>
          <rect x={px} y={420} width={126} height={600} fill="#D6A66B" stroke="#E8BC63" strokeWidth={6} />
          <rect x={px + 12} y={440} width={102} height={30} fill="#E8BC63" />
          {[28, 60, 94].map((d) => (
            <line key={d} x1={px + d} y1={480} x2={px + d} y2={1010} stroke="#B68B62" strokeWidth={4} />
          ))}
        </g>
      ))}
      {/* floor */}
      <rect x={-120} y={1000} width={1320} height={1000} fill="url(#floorGrad)" />
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={540 + i * 60} y1={1000} x2={540 + i * 240} y2={1920} stroke="#8F6A47" strokeWidth={3} opacity={0.35} />
      ))}
      {[1060, 1140, 1250, 1400, 1600, 1850].map((yy) => (
        <line key={yy} x1={-100} y1={yy} x2={1200} y2={yy} stroke="#8F6A47" strokeWidth={3} opacity={0.3} />
      ))}
      <polygon points="430,1100 650,1100 960,1920 120,1920" fill="#9C3540" stroke="#E8BC63" strokeWidth={8} />
      {/* dais + throne back */}
      <rect x={300} y={1100} width={480} height={34} fill="#A9784A" />
      <rect x={330} y={1020} width={420} height={84} fill="#C99A5E" stroke="#E8BC63" strokeWidth={4} />
      <path d="M 405 1040 V 560 Q 405 460 540 450 Q 675 460 675 560 V 1040 Z" fill="#6B3F2A" stroke="#E8BC63" strokeWidth={10} />
      <path d="M 425 1030 V 570 Q 425 480 540 472 Q 655 480 655 570 V 1030 Z" fill="#8D283B" />
      <circle cx={540} cy={580} r={36} fill="none" stroke="#E8BC63" strokeWidth={6} />
      <circle cx={540} cy={580} r={12} fill="#E8BC63" />
      <circle cx={540} cy={440} r={16} fill="#E8BC63" />
      <Lamp x={340} y={1018} s={0.55} />
      <Lamp x={740} y={1018} s={0.55} />
      <Silhouette x={70} y={1130} />
      <Silhouette x={1010} y={1130} />
      {[150, 930].map((cx) => (
        <polygon key={cx} points={`${cx - 100},560 ${cx + 60},560 ${cx + 380},1300 ${cx + 120},1300`} fill={`rgba(255,236,170,${shimmer})`} />
      ))}
    </g>
  );
};

const ThroneFront: React.FC = () => (
  <g>
    <rect x={395} y={975} width={290} height={125} fill="#8D283B" stroke="#E8BC63" strokeWidth={6} />
    <path d="M 395 975 Q 540 955 685 975 L 685 1002 Q 540 984 395 1002 Z" fill="#A63A4F" stroke="#E8BC63" strokeWidth={3} />
    <rect x={385} y={900} width={30} height={140} rx={8} fill="#6B3F2A" stroke="#E8BC63" strokeWidth={4} />
    <rect x={665} y={900} width={30} height={140} rx={8} fill="#6B3F2A" stroke="#E8BC63" strokeWidth={4} />
    <circle cx={400} cy={896} r={12} fill="#E8BC63" />
    <circle cx={680} cy={896} r={12} fill="#E8BC63" />
  </g>
);

/** Court: sandstone hall + throne + seated Akbar. Children are drawn in front. */
const Court: React.FC<{
  akbar: Partial<Omit<PersonP, 'kind' | 'x' | 'y' | 's' | 'seat'>>;
  children?: React.ReactNode;
}> = ({ akbar, children }) => (
  <g>
    <CourtBG />
    <Person kind="akbar" x={540} y={1017} s={0.95} seat={1} {...akbar} />
    <ThroneFront />
    {children}
  </g>
);

const HouseBG: React.FC = () => {
  const f = useCurrentFrame();
  const ray = 0.1 + Math.sin(f * 0.05) * 0.03;
  return (
    <g>
      <rect x={-120} y={-120} width={1320} height={1400} fill="url(#skyDay)" />
      <circle cx={170} cy={300} r={230} fill="url(#sunGlow)" />
      <circle cx={170} cy={300} r={70} fill="#FFF2B8" />
      <polygon points="170,300 560,1260 900,1260" fill={`rgba(255,240,180,${ray})`} />
      <polygon points="170,300 80,1260 360,1260" fill={`rgba(255,240,180,${ray * 0.7})`} />
      {[
        [480, 1060, 90],
        [640, 1040, 110],
        [820, 1070, 95],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <rect x={cx - 9} y={cy} width={18} height={110} fill="#5A3B2A" />
          <circle cx={cx} cy={cy} r={r} fill="#496B43" />
        </g>
      ))}
      {[
        [470, 1090],
        [600, 1110],
        [730, 1085],
      ].map(([hx, hy], i) => (
        <g key={i}>
          <rect x={hx} y={hy} width={90} height={70} fill="#C9A06E" />
          <path d={`M ${hx - 8} ${hy} L ${hx + 45} ${hy - 36} L ${hx + 98} ${hy} Z`} fill="#8B6548" />
        </g>
      ))}
      {/* Birbal's hut */}
      <rect x={30} y={820} width={360} height={430} fill="#B78A62" />
      <path d="M 0 830 L 210 690 L 420 830 Z" fill="#8B6548" />
      <path d="M 150 1250 V 1040 Q 150 980 210 980 Q 270 980 270 1040 V 1250 Z" fill="#4A3224" />
      <rect x={300} y={900} width={60} height={70} rx={10} fill="#FFD477" opacity={0.8} />
      {[880, 960, 1060, 1150].map((yy) => (
        <line key={yy} x1={30} y1={yy} x2={390} y2={yy} stroke="#9D7550" strokeWidth={3} opacity={0.5} />
      ))}
      {/* wall + ground */}
      <rect x={380} y={1130} width={820} height={130} fill="#B78A62" />
      <rect x={380} y={1118} width={820} height={16} fill="#C99D74" />
      <rect x={-120} y={1250} width={1320} height={800} fill="url(#groundGrad)" />
      {[
        [120, 1700],
        [300, 1850],
        [700, 1780],
        [250, 1400],
        [820, 1350],
      ].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={20 + (i % 3) * 8} ry={9} fill="#7A5A41" opacity={0.7} />
      ))}
    </g>
  );
};

interface YardP {
  behind?: React.ReactNode;
  children?: React.ReactNode;
  pot?: { x: number; y: number; swing: number; rope: number } | null;
  fire?: number | null;
  ropeEnd?: [number, number] | null;
}
/** Birbal's courtyard: house, tree branch, fire, hanging pot and rope. */
const Yard: React.FC<YardP> = ({ behind, children, pot = null, fire = null, ropeEnd = null }) => (
  <g>
    <HouseBG />
    <Tree />
    {behind}
    {fire !== null && <Fire x={FIRE.x} y={FIRE.y} lit={fire} />}
    {ropeEnd && (
      <path d={`M ${BR.x} ${BR.y} L ${ropeEnd[0]} ${ropeEnd[1]}`} stroke="#CDB98A" strokeWidth={7} strokeLinecap="round" fill="none" />
    )}
    {pot && (
      <g transform={`rotate(${pot.swing} ${BR.x} ${BR.y})`}>
        {pot.rope > 0 && (
          <line
            x1={pot.x}
            y1={pot.y - 170}
            x2={lerp(pot.x, BR.x, pot.rope)}
            y2={lerp(pot.y - 170, BR.y, pot.rope)}
            stroke="#CDB98A"
            strokeWidth={7}
            strokeLinecap="round"
          />
        )}
        <Pot x={pot.x} y={pot.y} />
        {pot.rope > 0.95 && <ellipse cx={BR.x} cy={BR.y} rx={14} ry={9} fill="none" stroke="#CDB98A" strokeWidth={6} />}
      </g>
    )}
    {children}
  </g>
);

const hungPot = (f: number) => ({ x: FIRE.x, y: 760, swing: Math.sin(f * 0.08) * 1.2, rope: 1 });

/** Freezing Yamuna at night -> sunrise, with chest-deep washerman and distant lamp. */
const RiverWorld: React.FC<{
  dawn?: number;
  moonX?: number;
  waterTop?: number;
  wx?: number;
  expr?: string;
  lookX?: number;
  lookY?: number;
  walking?: boolean;
}> = ({ dawn = 0, moonX = 220, waterTop = 860, wx = WX, expr = 'freeze', lookX = 0, lookY = 0, walking = false }) => {
  const f = useCurrentFrame();
  const skyTop = interpolateColors(dawn, [0, 0.5, 1], ['#101B35', '#2E4A78', '#7FA3C9']);
  const skyBot = interpolateColors(dawn, [0, 0.5, 1], ['#1E3558', '#8A7C9A', '#F8C79A']);
  const palace = interpolateColors(dawn, [0, 1], ['#4A5169', '#8F8795']);
  const skyId = `skyDyn${Math.round(dawn * 100)}`;
  const night = 1 - dawn;
  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect x={-120} y={-120} width={1320} height={840} fill={`url(#${skyId})`} />
      {STARS.map((st, i) => (
        <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#FFFFFF" opacity={night * (0.5 + 0.5 * Math.sin(f * 0.1 + st.p))} />
      ))}
      <circle cx={moonX} cy={260 + Math.abs(moonX - 540) * 0.12} r={120} fill="url(#mistGrad)" opacity={night * 0.7} />
      <circle cx={moonX} cy={260 + Math.abs(moonX - 540) * 0.12} r={48} fill="#F4F6F5" opacity={night * 0.95} />
      <circle cx={250} cy={720 - dawn * 70} r={200} fill="url(#sunGlow)" opacity={ip(dawn, [0.3, 1], [0, 0.9])} />
      <circle cx={250} cy={720 - dawn * 70} r={62} fill="#FFD477" opacity={ip(dawn, [0.4, 1], [0, 0.95])} />
      {/* distant palace */}
      <g fill={palace}>
        <rect x={560} y={600} width={470} height={100} />
        <rect x={600} y={540} width={380} height={64} />
        <ellipse cx={790} cy={540} rx={86} ry={64} />
        <rect x={781} y={462} width={18} height={30} />
        <circle cx={790} cy={458} r={8} />
        {[590, 990].map((px) => (
          <g key={px}>
            <rect x={px - 14} y={470} width={28} height={140} />
            <ellipse cx={px} cy={468} rx={22} ry={26} />
            <rect x={px - 3} y={430} width={6} height={20} />
          </g>
        ))}
        <ellipse cx={680} cy={548} rx={34} ry={28} />
        <ellipse cx={900} cy={548} rx={34} ry={28} />
        {Array.from({ length: 18 }, (_, i) => (
          <rect key={i} x={560 + i * 26} y={590} width={14} height={14} />
        ))}
      </g>
      <path d="M 772 700 V 640 Q 772 616 790 616 Q 808 616 808 640 V 700 Z" fill="#222842" />
      <circle cx={LAMP.x} cy={LAMP.y - 20} r={120} fill="url(#lampGlow)" opacity={0.35 * (1 - dawn * 0.6)} />
      <Lamp x={LAMP.x} y={LAMP.y} s={0.3} />
      {/* river */}
      <rect x={-120} y={700} width={1320} height={1300} fill="url(#riverBack)" />
      <rect x={-120} y={700} width={1320} height={500} fill="url(#dawnTint)" opacity={dawn} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse
          key={i}
          cx={LAMP.x + Math.sin(f * 0.12 + i) * 10}
          cy={735 + i * 60}
          rx={14 + i * 7}
          ry={5}
          fill="#FFB24F"
          opacity={(0.5 - i * 0.07) * (1 - dawn * 0.8)}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={wavePath(730 + i * 34, f + i * 9, 3)} stroke="#9CC4DC" strokeWidth={2} fill="none" opacity={0.35} />
      ))}
      <Person
        kind="washer"
        x={wx}
        y={WY}
        s={WS}
        expr={expr}
        armL={-52}
        armR={-52}
        shiver={4.5}
        lookX={lookX}
        lookY={lookY}
        walk={walking ? f * 0.4 : undefined}
      />
      <path d={`${wavePath(waterTop, f, 8)} L 1200 1960 L -120 1960 Z`} fill="url(#riverFront)" />
      <path d={wavePath(waterTop, f, 8)} stroke="rgba(201,231,242,0.75)" strokeWidth={4} fill="none" />
      {[0, 1].map((k) => {
        const ph = ((f + k * 20) % 40) / 40;
        return (
          <ellipse
            key={k}
            cx={wx}
            cy={waterTop + 8}
            rx={70 + ph * 110}
            ry={10 + ph * 18}
            fill="none"
            stroke="#C9E7F2"
            strokeWidth={3}
            opacity={(1 - ph) * 0.6}
          />
        );
      })}
      {ICE.map((ic, i) => {
        const ox = ic.x + Math.sin(f * 0.02 + i) * 10;
        return (
          <polygon
            key={i}
            points={`${ox},${ic.y} ${ox + ic.w * 0.2},${ic.y - ic.w * 0.12} ${ox + ic.w * 0.7},${ic.y - ic.w * 0.1} ${ox + ic.w},${ic.y} ${ox + ic.w * 0.6},${ic.y + ic.w * 0.1} ${ox + ic.w * 0.15},${ic.y + ic.w * 0.08}`}
            fill="#C9E7F2"
            opacity={0.75}
            stroke="#F4F6F5"
            strokeWidth={3}
          />
        );
      })}
      <Mist y={780} op={0.32 * (1 - dawn * 0.5)} />
      <Mist y={waterTop + 60} op={0.18} />
      <Breath x={wx + 8} y={WY - 500 * WS} />
      <Snow count={70} op={0.85 * (1 - dawn * 0.5)} />
    </g>
  );
};

/** Courtier's thought bubble: tiny lamp + shivering washerman. */
const ThoughtBubble: React.FC<{ x: number; y: number; r: number; start: number }> = ({ x, y, r, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f - start, fps, config: { damping: 12, stiffness: 140 } });
  if (f < start) return null;
  const R = r * sp;
  const shiverX = Math.sin(f * 2.9) * 2;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx={60} cy={r + 30} r={12 * sp} fill="#FFFFFF" opacity={0.9} />
      <circle cx={80} cy={r + 62} r={8 * sp} fill="#FFFFFF" opacity={0.9} />
      <clipPath id="bubbleClip">
        <circle cx={0} cy={0} r={R} />
      </clipPath>
      <g clipPath="url(#bubbleClip)">
        <rect x={-r} y={-r} width={2 * r} height={2 * r} fill="#101B35" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={-100 + i * 42} cy={-100 + (i % 3) * 24} r={2.4} fill="#FFFFFF" opacity={0.8} />
        ))}
        <rect x={20} y={-30} width={110} height={50} fill="#4A5169" />
        <ellipse cx={75} cy={-34} rx={30} ry={22} fill="#4A5169" />
        <Lamp x={75} y={6} s={0.3} />
        <rect x={-r} y={14} width={2 * r} height={r} fill="#244E70" />
        <g transform={`translate(${-55 + shiverX},0)`}>
          <ellipse cx={0} cy={34} rx={26} ry={16} fill="#80634B" />
          <circle cx={0} cy={4} r={20} fill="#A96E4B" />
          <path d="M -20 0 Q 0 -26 20 0 Q 0 -10 -20 0 Z" fill="#211A18" />
        </g>
        <rect x={-r} y={34} width={2 * r} height={r} fill="#2A5C82" opacity={0.92} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={-90 + i * 55} cy={-70 + ((f * 2 + i * 30) % 120)} r={3} fill="#F4F6F5" />
        ))}
      </g>
      <circle cx={0} cy={0} r={R} fill="none" stroke="#FFFFFF" strokeWidth={7} />
    </g>
  );
};

/** Iris-wipe flashback to the freezing river. */
const FlashbackIris: React.FC<{ start: number; end: number; cam: CamP }> = ({ start, end, cam }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = Math.min(ip(f, [start, start + 10], [0, 75], eo), ip(f, [end - 10, end], [75, 0], eio));
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)` }}>
      <Shot cam={cam}>
        <RiverWorld expr="freeze" lookX={1.2} lookY={-0.3} />
      </Shot>
      <AbsoluteFill style={{ backgroundColor: 'rgba(120,170,220,0.12)' }} />
      <Vignette />
    </AbsoluteFill>
  );
};

const DistanceMarker: React.FC<{ op: number }> = ({ op }) => (
  <g opacity={op}>
    <line x1={470} y1={880} x2={470} y2={1400} stroke="#FFD477" strokeWidth={6} strokeDasharray="18 14" />
    <polygon points="470,866 454,900 486,900" fill="#FFD477" />
    <polygon points="470,1414 454,1380 486,1380" fill="#FFD477" />
  </g>
);

// =============================================================================
// SCENES
// =============================================================================
// Scene 1 (0-120): The Impossible Winter Challenge
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const courtShot = f >= 60 && f < 90;
  const cutFlash = Math.max(ip(f, [59, 61, 67], [0, 0.7, 0]), ip(f, [89, 91, 97], [0, 0.7, 0]));
  let content: React.ReactNode;
  if (courtShot) {
    content = (
      <Shot
        cam={{
          fx: ip(f, [60, 74], [200, 540], eo),
          fy: 780,
          s: ip(f, [60, 90], [1.9, 1.6]),
          shake: ip(f, [60, 64, 72], [6, 4, 0]),
        }}
      >
        <Court akbar={{ expr: 'proud', armR: 100 + Math.sin((f - 60) * 0.35) * 8, armL: -10, lookX: -0.5 }}>
          <GoldBag x={745} y={1050} s={0.95} />
        </Court>
      </Shot>
    );
  } else if (f < 60) {
    content = (
      <Shot
        cam={{
          fx: ip(f, [0, 30, 58], [420, 420, 540], eio),
          fy: ip(f, [0, 30, 58], [670, 670, 960], eio),
          s: ip(f, [0, 30, 58], [3.3, 2.8, 1.0], eio),
        }}
      >
        <RiverWorld expr="freeze" lookX={0.8} lookY={-0.4} />
      </Shot>
    );
  } else {
    content = (
      <Shot
        cam={{
          fx: ip(f, [90, 120], [560, 430], eio),
          fy: ip(f, [90, 120], [900, 740], eio),
          s: ip(f, [90, 120], [1.1, 2.1], eio),
        }}
      >
        <RiverWorld expr="determined" lookX={1.4} lookY={-0.4} />
      </Shot>
    );
  }
  return (
    <AbsoluteFill>
      {content}
      <Vignette />
      <TitleCard
        top={12}
        start={-6}
        end={116}
        lines={[
          { t: 'THE IMPOSSIBLE', size: 84, color: '#FFFFFF' },
          { t: 'CHALLENGE', size: 122, color: '#E8BC63' },
        ]}
      />
      <Flash color="#FFFFFF" a={cutFlash} />
    </AbsoluteFill>
  );
};

// Scene 2 (120-240): A Poor Man Accepts
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const dawn = ip(f, [62, 112], [0, 1], eio);
  const cam = camAt(
    f,
    [0, 30, 60, 66, 90, 120],
    [380, 420, 420, 560, 560, 540],
    [900, 830, 690, 660, 660, 960],
    [1.5, 1.6, 2.5, 2.0, 2.0, 1.0]
  );
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <RiverWorld
          dawn={dawn}
          moonX={ip(f, [0, 120], [160, 930])}
          waterTop={ip(f, [0, 34], [1050, 860], eo)}
          wx={ip(f, [0, 26], [260, 420], eo)}
          expr={f < 60 ? 'freeze' : 'determined'}
          lookX={f < 60 ? 0.5 : 1.6}
          lookY={f < 60 ? 0 : -0.3}
          walking={f < 26}
        />
      </Shot>
      <Vignette />
      <Flash color="#FFE2A8" a={ip(f, [104, 120], [0, 0.85])} />
    </AbsoluteFill>
  );
};

// Scene 3 (240-360): The Jealous Accusation
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const wx = ip(f, [0, 34], [-120, 300], eo);
  const cx = ip(f, [30, 60], [1250, 870], eo);
  const armL = ip(f, [58, 66], [-6, 88], eo) - ip(f, [72, 82], [0, 94], eio);
  const armR = ip(f, [72, 84], [-6, 150], eo);
  const punch = ip(f, [56, 66], [0, 1], eo);
  const cam: CamP =
    f < 90
      ? {
          fx: lerp(540, 860, punch),
          fy: lerp(950, 860, punch),
          s: lerp(ip(f, [0, 56], [1.0, 1.1]), 1.7, punch),
          shake: ip(f, [56, 60, 72], [0, 7, 0]),
        }
      : { fx: 300, fy: 900, s: ip(f, [90, 120], [2.4, 2.9], eio) };
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Court akbar={{ expr: 'proud', expr2: 'serious', mix: ip(f, [56, 70], [0, 1]), lookX: -0.4 }}>
          <GoldBag x={745} y={1050} s={0.95} />
          <Person
            kind="washer"
            x={wx}
            y={FY}
            s={1.25}
            expr={f < 90 ? 'hope' : 'confused'}
            armL={f < 34 ? -14 : -22}
            armR={-22}
            walk={f < 34 ? f * 0.45 : undefined}
            lookX={f < 90 ? 0.5 : 0.8}
            slump={0.3}
          />
          <Person
            kind="courtier"
            x={cx}
            y={FY}
            s={1.25}
            expr="smug"
            armL={armL}
            armR={armR}
            walk={f >= 30 && f < 60 ? f * 0.45 : undefined}
            lookX={-0.8}
            tilt={ip(f, [56, 66], [0, -5])}
          />
          <ThoughtBubble x={690} y={430} r={140} start={70} />
        </Court>
      </Shot>
      <Vignette />
      <Flash color="#FFFFFF" a={ip(f, [88, 91, 98], [0, 0.6, 0])} />
    </AbsoluteFill>
  );
};

// Scene 4 (360-480): Akbar Denies the Reward
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const sx = f < 62 ? ip(f, [40, 62], [1300, 770], eo) : f < 72 ? 770 : ip(f, [72, 100], [770, 1350], eio);
  const bt = ip(f, [58, 70], [0, 1], eio);
  const bagX = f < 58 ? 745 : f < 70 ? lerp(745, sx - 50, bt) : sx - 50;
  const bagY = f < 58 ? 1050 : lerp(1050, 1390, bt);
  const cam = camAt(f, [0, 40, 52, 82, 120], [540, 540, 540, 540, 250], [700, 700, 1000, 1000, 960], [2.0, 2.5, 1.15, 1.15, 2.6]);
  const nod = f >= 20 && f < 40 ? 0.5 * Math.max(0, Math.sin((f - 20) * 0.32)) : 0;
  const servantMoving = (f >= 40 && f < 62) || f >= 72;
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Court
          akbar={{
            expr: 'serious',
            expr2: 'suspicious',
            mix: ip(f, [8, 24], [0, 1]),
            armR: ip(f, [40, 52], [-6, 115], eo) - ip(f, [70, 84], [0, 121], eio),
            bow: nod,
            lookX: -0.4,
          }}
        >
          <Person
            kind="washer"
            x={ip(f, [85, 115], [300, 240])}
            y={FY}
            s={1.25}
            expr="hope"
            expr2="sad"
            mix={ip(f, [72, 92], [0, 1])}
            slump={ip(f, [78, 104], [0, 1])}
            lookY={f > 90 ? 1 : 0}
            armL={-18}
            armR={-18}
          />
          <Person kind="courtier" x={870} y={FY} s={1.25} expr="smug" armL={-14} armR={-14} lookX={-0.8} tilt={Math.sin(f * 0.2) * 2} />
          <Person
            kind="messenger"
            x={sx}
            y={FY}
            s={1.15}
            expr="neutral"
            armL={f >= 58 ? 40 : -10}
            armR={-10}
            walk={servantMoving ? f * 0.5 : undefined}
          />
          <GoldBag x={bagX} y={bagY} s={0.95} />
        </Court>
      </Shot>
      <Vignette />
      <Flash color="#F0D9A9" a={ip(f, [106, 120], [0, 0.85])} />
    </AbsoluteFill>
  );
};

// Scene 5 (480-600): Birbal's Clever Plan
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const day2 = f >= 72;
  const cam = camAt(
    f,
    [0, 30, 60, 72, 100, 108, 120],
    [500, 520, 700, 650, 560, 560, 600],
    [1150, 1150, 960, 1200, 1350, 1350, 950],
    [1.15, 1.2, 2.2, 1.2, 1.4, 1.4, 1.4]
  );
  const wipeX = ip(f, [56, 92], [-1500, 1500]);
  const lit = ip(f, [96, 112], [0, 1], eo);
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Yard
          fire={day2 ? lit : null}
          pot={day2 ? { x: 420, y: 1450, swing: 0, rope: 0 } : null}
          behind={
            day2 ? (
              <Person
                kind="birbal"
                x={510}
                y={1470}
                s={1.0}
                expr="calm"
                armL={-10 + Math.sin(f * 0.4) * 8}
                armR={ip(f, [92, 104], [-10, 40])}
                lookY={ip(f, [108, 118], [0.4, -1])}
                tilt={ip(f, [108, 118], [0, -6])}
              />
            ) : (
              <Person
                kind="birbal"
                x={700}
                y={1580}
                s={1.15}
                expr="neutral"
                expr2="calm"
                mix={ip(f, [30, 50], [0, 1])}
                armL={-25}
                armR={-25}
                lookX={-0.8}
              />
            )
          }
        >
          {!day2 && (
            <Person
              kind="washer"
              x={300}
              y={1580}
              s={1.15}
              expr="sad"
              armL={-20 + Math.sin(f * 0.4) * 22}
              armR={-20 - Math.sin(f * 0.4) * 22}
              lookX={0.8}
              slump={0.5}
            />
          )}
        </Yard>
      </Shot>
      <Vignette />
      <AbsoluteFill
        style={{
          background: 'linear-gradient(100deg, rgba(255,225,150,0) 0%, rgba(255,225,150,0.95) 50%, rgba(255,225,150,0) 100%)',
          transform: `translateX(${wipeX}px)`,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// Scene 6 (600-720): The Pot Ten Feet Above the Fire
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const rope = ip(f, [0, 18], [0, 1], eo);
  const potX = ip(f, [22, 66], [420, 600], eio);
  const potY = ip(f, [22, 66], [1450, 760], eio);
  const swing = f < 66 ? 0 : Math.sin((f - 66) * 0.35) * 4 * Math.exp(-(f - 66) * 0.05);
  const bx = f < 62 ? 510 : ip(f, [62, 90], [510, BB.x], eio);
  const by = f < 62 ? 1470 : ip(f, [62, 90], [1470, BB.y], eio);
  const bs = f < 62 ? 1.0 : ip(f, [62, 90], [1.0, BB.s], eio);
  const seat = ip(f, [80, 92], [0, 1], eio);
  const pull = f >= 20 && f < 66 ? 1 : 0;
  const handX = bx - 50 * bs;
  const handY = by - 283 * bs;
  const t2 = ip(f, [62, 82], [0, 1], eio);
  const ropeEnd: [number, number] = [lerp(handX, PEG.x, t2), lerp(handY, PEG.y, t2)];
  const cam = camAt(f, [0, 30, 60, 90, 104, 120], [620, 620, 620, 620, 560, 540], [1350, 1300, 800, 760, 900, 960], [1.5, 1.5, 1.35, 1.3, 1.1, 1.0]);
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Yard
          fire={1}
          pot={{ x: potX, y: potY, swing, rope }}
          ropeEnd={rope > 0.95 ? ropeEnd : null}
          behind={
            <Person
              kind="birbal"
              x={bx}
              y={by}
              s={bs}
              expr="calm"
              seat={seat}
              armL={-10 + pull * Math.sin(f * 0.5) * 10}
              armR={-10 + pull * Math.cos(f * 0.5) * 10}
              walk={f >= 62 && f < 90 ? f * 0.4 : undefined}
              lookY={f < 60 ? -0.6 : 0}
            />
          }
        >
          <DistanceMarker op={ip(f, [88, 104], [0, 0.9])} />
        </Yard>
      </Shot>
      <Vignette />
    </AbsoluteFill>
  );
};

// Scene 7 (720-840): Akbar Questions Birbal
const Scene7: React.FC = () => {
  const f = useCurrentFrame();
  const ax = ip(f, [0, 40], [-140, AK.x], eo);
  const cam = camAt(
    f,
    [0, 45, 58, 88, 100, 120],
    [250, 380, 380, 500, 520, 540],
    [1250, 1250, 1250, 760, 860, 1100],
    [1.3, 1.3, 1.3, 1.3, 1.2, 1.15]
  );
  const toFire = ip(f, [40, 52], [0, 1]);
  const toPot = ip(f, [56, 70], [0, 1]) - ip(f, [88, 98], [0, 1]);
  const gesture = ip(f, [90, 104], [-6, 62], eo);
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Yard fire={1} pot={hungPot(f)} ropeEnd={[PEG.x, PEG.y]}>
          <Person kind="birbal" x={BB.x} y={BB.y} s={BB.s} seat={1} expr="calm" armL={-30} armR={-30} lookX={-0.6} />
          <Person
            kind="akbar"
            x={ax}
            y={AK.y}
            s={AK.s}
            expr={f < 40 ? 'serious' : 'confused'}
            walk={f < 40 ? f * 0.5 : undefined}
            lookX={0.5 + toFire * 0.5 + toPot * 0.4 - ip(f, [92, 102], [0, 1.6])}
            lookY={toFire * 0.8 - toPot * 1.8 + ip(f, [88, 98], [0, 1.2]) * 0.2}
            tilt={toFire * 5 - toPot * 11}
            armL={gesture}
            armR={gesture}
          />
        </Yard>
      </Shot>
      <Vignette />
      <Flash color="#FFFFFF" a={ip(f, [118, 120], [0, 0.3])} />
    </AbsoluteFill>
  );
};

// Scene 8 (840-1020): Birbal's Perfect Answer
const Scene8: React.FC = () => {
  const f = useCurrentFrame();
  const seat = ip(f, [0, 30], [1, 0], eio);
  const bow = Math.sin(ip(f, [18, 34], [0, Math.PI])) * 0.6;
  let armL: number;
  if (f < 75) armL = ip(f, [34, 46], [-25, 164], eo);
  else if (f < 105) armL = 164;
  else if (f < 135) armL = ip(f, [105, 125], [164, 14], eio);
  else if (f < 165) armL = 89 + 75 * Math.sin((f - 135) * 0.22 - Math.PI / 2);
  else armL = ip(f, [165, 175], [14, -25], eio);
  const armR = f < 34 ? -25 : f < 165 ? -14 : -25;
  const cam = camAt(
    f,
    [0, 30, 40, 75, 105, 135, 165, 180],
    [640, 640, 640, 640, 560, 540, 540, 330],
    [1300, 1250, 1050, 1000, 1150, 1150, 1150, 960],
    [1.4, 1.4, 1.25, 1.2, 1.1, 1.1, 1.1, 1.9]
  );
  const fbCam: CamP = { fx: 600, fy: 820, s: ip(f, [75, 105], [1.15, 1.4]) };
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Yard fire={1} pot={hungPot(f)} ropeEnd={[PEG.x, PEG.y]}>
          <Person kind="birbal" x={BB.x} y={BB.y} s={BB.s} seat={seat} bow={bow} expr="calm" armL={armL} armR={armR} lookX={-0.6} />
          <Person
            kind="akbar"
            x={AK.x}
            y={AK.y}
            s={AK.s}
            expr="confused"
            expr2="realize"
            mix={ip(f, [150, 180], [0, 1])}
            lookX={0.9}
            armL={-8}
            armR={-8}
            tilt={ip(f, [150, 180], [0, 3])}
          />
        </Yard>
      </Shot>
      <Vignette />
      <FlashbackIris start={75} end={105} cam={fbCam} />
    </AbsoluteFill>
  );
};

// Scene 9 (1020-1170): Akbar Realizes His Mistake
const Scene9: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(
    f,
    [0, 30, 60, 90, 120, 150],
    [450, 450, 300, 300, 300, 520],
    [940, 940, 964, 964, 964, 1100],
    [1.6, 1.6, 2.2, 2.2, 2.2, 1.15]
  );
  const fbCam: CamP = { fx: 420, fy: 760, s: ip(f, [30, 60], [1.6, 2.0]) };
  const early = f < 88;
  const nod = f >= 100 && f < 118 ? 0.4 * Math.sin(ip(f, [100, 118], [0, Math.PI])) : 0;
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Yard fire={1} pot={hungPot(f)} ropeEnd={[PEG.x, PEG.y]}>
          <Person
            kind="birbal"
            x={BB.x}
            y={BB.y}
            s={BB.s}
            seat={1}
            expr="calm"
            armL={-30}
            armR={-30}
            lookX={-0.6}
            bow={ip(f, [118, 132], [0, 0.8], eo) - ip(f, [138, 150], [0, 0.8], eo)}
          />
          <Person
            kind="akbar"
            x={AK.x}
            y={AK.y}
            s={AK.s}
            expr={early ? 'confused' : 'realize'}
            expr2={early ? 'realize' : 'smile'}
            mix={early ? ip(f, [60, 88], [0, 1]) : ip(f, [88, 106], [0, 1])}
            lookX={ip(f, [56, 72], [1.4, 1.2])}
            lookY={ip(f, [56, 72], [-1, 0.2])}
            tilt={ip(f, [0, 20], [0, -5]) * (1 - ip(f, [56, 72], [0, 1]))}
            bow={nod}
            armL={-8}
            armR={-8}
          />
        </Yard>
      </Shot>
      <Vignette />
      <FlashbackIris start={30} end={60} cam={fbCam} />
      <Flash color="#FFD477" a={ip(f, [132, 150], [0, 1])} />
    </AbsoluteFill>
  );
};

// Scene 10 (1170-1290): Justice Is Served
const Scene10: React.FC = () => {
  const f = useCurrentFrame();
  const attX = ip(f, [0, 30, 40, 56], [1250, 640, 640, 600], eo);
  const t1 = ip(f, [22, 34], [0, 1], eio);
  const t2 = ip(f, [60, 74], [0, 1], eio);
  const bagX = f < 22 ? 745 : f < 34 ? lerp(745, attX - 50, t1) : f < 60 ? attX - 50 : lerp(attX - 50, 380, t2);
  const bagY = f < 22 ? 1050 : f < 34 ? lerp(1050, 1430, t1) : f < 60 ? 1430 : lerp(1430, 1285, t2);
  const cam = camAt(f, [0, 30, 45, 60, 90, 120], [540, 540, 480, 440, 440, 540], [800, 800, 1180, 1180, 1180, 960], [1.5, 1.4, 1.5, 1.5, 1.4, 1.0]);
  const bowW = ip(f, [66, 80], [0, 1], eo) - ip(f, [84, 94], [0, 1], eo);
  const moving = f < 30 || (f >= 40 && f < 56);
  return (
    <AbsoluteFill>
      <Shot cam={cam}>
        <Court
          akbar={{
            expr: 'proud',
            expr2: 'smile',
            mix: ip(f, [0, 20], [0, 1]),
            armR: ip(f, [0, 12], [-6, 100], eo) - ip(f, [60, 76], [0, 106], eio),
            lookX: 0.8,
          }}
        >
          <Person kind="birbal" x={210} y={1470} s={1.0} expr="smile" armL={-25} armR={-25} lookX={0.6} />
          <Person
            kind="courtier"
            x={870}
            y={1500}
            s={1.1}
            expr="smug"
            expr2="worried"
            mix={ip(f, [16, 36], [0, 1])}
            slump={ip(f, [20, 50], [0, 1])}
            lookY={ip(f, [20, 50], [0, 1])}
            armL={-12}
            armR={-12}
          />
          <Person
            kind="washer"
            x={380}
            y={1640}
            s={1.2}
            expr="hope"
            expr2="happy"
            mix={ip(f, [40, 65], [0, 1])}
            bow={bowW}
            armL={-30}
            armR={-30}
            lookX={0.4}
          />
          <Person
            kind="messenger"
            x={attX}
            y={1620}
            s={1.15}
            expr="neutral"
            armL={f >= 34 && f < 76 ? 50 : -10}
            armR={-10}
            walk={moving ? f * 0.5 : undefined}
            lookX={-0.6}
          />
          <GoldBag x={bagX} y={bagY} s={0.95} />
        </Court>
      </Shot>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at 50% 55%, rgba(255,214,120,0.9) 0%, rgba(255,214,120,0) 65%)',
          mixBlendMode: 'screen',
          opacity: ip(f, [60, 100], [0, 0.35]),
          pointerEvents: 'none',
        }}
      />
      <Vignette />
      <TitleCard
        top={12}
        start={78}
        lines={[
          { t: 'JUSTICE IS', size: 104, color: '#FFFFFF' },
          { t: 'SERVED!', size: 136, color: '#E8BC63' },
        ]}
      />
      <Flash color="#FFD477" a={ip(f, [0, 20], [1, 0])} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN COMPONENT — exact frame sequencing (1290 frames total)
// =============================================================================
const SCENES: { from: number; d: number; C: React.FC }[] = [
  { from: 0, d: 120, C: Scene1 },
  { from: 120, d: 120, C: Scene2 },
  { from: 240, d: 120, C: Scene3 },
  { from: 360, d: 120, C: Scene4 },
  { from: 480, d: 120, C: Scene5 },
  { from: 600, d: 120, C: Scene6 },
  { from: 720, d: 120, C: Scene7 },
  { from: 840, d: 180, C: Scene8 },
  { from: 1020, d: 150, C: Scene9 },
  { from: 1170, d: 120, C: Scene10 },
];

const AkbarBirbalJustice: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = Math.min(frame, durationInFrames - 1) / durationInFrames;
  return (
    <AbsoluteFill style={{ backgroundColor: '#101B35' }}>
      {SCENES.map(({ from, d, C }) => (
        <Sequence key={from} from={from} durationInFrames={d}>
          <C />
        </Sequence>
      ))}
      {/* subtle global grade: cooler start, warmer finish */}
      <AbsoluteFill style={{ backgroundColor: `rgba(255,200,120,${0.02 + 0.05 * t})`, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

export default AkbarBirbalJustice;