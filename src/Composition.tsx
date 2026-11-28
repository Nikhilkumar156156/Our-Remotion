import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const MyComp = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});aimport React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing, AbsoluteFill, Sequence, spring } from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// 10-second condensed cut of the "Luffy's Top 5 Gears" ranking (300 frames)
// Hook 45 | #5 40 | #4 40 | #3 40 | #2 45 | #1 50 | Outro 40 = 300 frames
// =============================================================================
export const compositionConfig = {
  id: 'LuffyTopFiveGears',
  durationInSeconds: 10,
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

const FONT = "'Anton','Bebas Neue','Impact','Arial Black',sans-serif";

const C = {
  red: '#F1273F',
  orange: '#FF8A24',
  blue: '#26BFFF',
  purple: '#A44AFF',
  gold: '#FFD447',
  white: '#FFFFFF',
  support: '#B8C3D9',
  ink: '#0a0a14',
};

const PARTICLES = Array.from({ length: 36 }, (_, i) => ({
  x: seededRandom(i + 1) * 1080,
  y: seededRandom(i + 50) * 1920,
  r: 3 + seededRandom(i + 100) * 8,
  s: 0.5 + seededRandom(i + 150) * 2,
  ph: seededRandom(i + 200) * 6.28,
}));

const CLOUDS = Array.from({ length: 9 }, (_, i) => ({
  x: seededRandom(i + 300) * 1500,
  y: 200 + seededRandom(i + 350) * 1500,
  s: 0.8 + seededRandom(i + 400) * 1.4,
  v: 1 + seededRandom(i + 450) * 2.5,
}));

const STARS = Array.from({ length: 10 }, (_, i) => ({
  x: 80 + seededRandom(i + 500) * 920,
  y: 200 + seededRandom(i + 550) * 1400,
  s: 14 + seededRandom(i + 600) * 22,
  ph: seededRandom(i + 650) * 6.28,
}));

// =============================================================================
// HELPERS
// =============================================================================
type Gear = '1' | '2' | '3' | '4' | 'zoan' | '5';
type Expr = 'smile' | 'determined' | 'battle' | 'excited' | 'laugh';
type Pose = 'idle' | 'point' | 'fight' | 'cheer';

const ip = (
  f: number,
  i: number[],
  o: number[],
  easing?: (t: number) => number
): number =>
  interpolate(f, i, o, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

const starPoints = (spikes: number, outer: number, inner: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / spikes;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
};

const shake = (f: number, amt: number): [number, number] => [
  Math.sin(f * 7.3) * amt,
  Math.cos(f * 9.1) * amt,
];

const outlineText: React.CSSProperties = {
  fontFamily: FONT,
  margin: 0,
  lineHeight: 1.02,
  WebkitTextStroke: '8px #0a0a14',
  paintOrder: 'stroke fill',
  textShadow: '0 8px 0 #0a0a14',
};

// =============================================================================
// REUSABLE VISUAL COMPONENTS
// =============================================================================
const FxLayer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: 'absolute', left: 0, top: 0 }}
  >
    {children}
  </svg>
);

const Burst: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  p: number;
  spikes?: number;
  rot?: number;
  stroke?: string;
}> = ({ x, y, size, color, p, spikes = 12, rot = 0, stroke }) => {
  if (p <= 0 || p >= 1) return null;
  const s = interpolate(p, [0, 1], [0.2, 1.2], { easing: Easing.out(Easing.cubic) });
  return (
    <polygon
      points={starPoints(spikes, size, size * 0.5)}
      fill={color}
      stroke={stroke}
      strokeWidth={stroke ? 8 : 0}
      opacity={1 - p * p}
      transform={`translate(${x} ${y}) rotate(${rot + p * 50}) scale(${s})`}
    />
  );
};

const EnergyRing: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  dir?: number;
  width?: number;
  opacity?: number;
}> = ({ cx, cy, r, color, dir = 1, width = 10, opacity = 0.8 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`rotate(${frame * 3 * dir} ${cx} ${cy})`} opacity={opacity}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={`${r * 0.9} ${r * 0.35}`}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 16px ${color})` }}
      />
    </g>
  );
};

const SteamCloud: React.FC<{ x: number; y: number; t: number; max?: number }> = ({
  x,
  y,
  t,
  max = 130,
}) => {
  if (t <= 0 || t >= 1) return null;
  const r = 30 + t * max;
  return (
    <g opacity={0.65 * (1 - t)} transform={`translate(${x} ${y - t * 80})`}>
      <circle cx={0} cy={0} r={r} fill="#fff" />
      <circle cx={r * 0.7} cy={-r * 0.2} r={r * 0.75} fill="#fff" />
      <circle cx={-r * 0.7} cy={r * 0.1} r={r * 0.7} fill="#fff" />
    </g>
  );
};

const CloudShape: React.FC<{
  x: number;
  y: number;
  s: number;
  fill?: string;
  opacity?: number;
}> = ({ x, y, s, fill = '#fff', opacity = 0.92 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} fill={fill}>
    <circle cx={0} cy={0} r={60} />
    <circle cx={70} cy={-25} r={78} />
    <circle cx={145} cy={0} r={58} />
    <rect x={-40} y={0} width={230} height={55} rx={27} />
  </g>
);

const DarkBg: React.FC<{ accent: string; accent2: string; speed?: number }> = ({
  accent,
  accent2,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 52%, #24133D 0%, #101629 45%, #08090F 100%)',
      }}
    >
      <FxLayer>
        <g transform="translate(540 1000)">
          {Array.from({ length: 12 }, (_, i) => (
            <polygon
              key={i}
              points="0,-14 1500,-70 1500,70"
              fill={i % 2 ? accent : accent2}
              opacity={0.07}
              transform={`rotate(${i * 30 + frame * 0.6})`}
            />
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <EnergyRing
            key={i}
            cx={540}
            cy={1000}
            r={320 + i * 170}
            color={i % 2 ? accent2 : accent}
            dir={i % 2 ? -1 : 1}
            width={5}
            opacity={0.45}
          />
        ))}
        {PARTICLES.map((p, i) => {
          const y = (((p.y - frame * p.s * 6) % 1920) + 1920) % 1920;
          return (
            <circle
              key={i}
              cx={p.x}
              cy={y}
              r={p.r}
              fill={i % 2 ? accent : accent2}
              opacity={0.35 + 0.35 * Math.sin(frame * 0.2 + p.ph)}
            />
          );
        })}
        <g transform="translate(540 1000)">
          {Array.from({ length: 16 }, (_, i) => {
            const d = 520 + ((frame * 40 * speed + i * 97) % 700);
            return (
              <line
                key={i}
                x1={d}
                y1={0}
                x2={d + 170}
                y2={0}
                stroke="#fff"
                strokeWidth={4}
                strokeLinecap="round"
                opacity={0.22}
                transform={`rotate(${i * 22.5})`}
              />
            );
          })}
        </g>
      </FxLayer>
    </AbsoluteFill>
  );
};

const SkyBg: React.FC<{ gold?: boolean }> = ({ gold }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: gold
          ? 'linear-gradient(180deg, #FFF3D1 0%, #FFE3B0 55%, #FFD0A0 100%)'
          : 'linear-gradient(180deg, #35B6FF 0%, #8CD8FF 55%, #D2F0FF 100%)',
      }}
    >
      <FxLayer>
        <g transform="translate(540 1000)">
          {Array.from({ length: 10 }, (_, i) => (
            <polygon
              key={i}
              points="0,-30 1500,-110 1500,110"
              fill={gold ? '#FFFFFF' : '#FFE27A'}
              opacity={0.2 + 0.08 * Math.sin(frame * 0.3 + i)}
              transform={`rotate(${i * 36 + frame * 0.8})`}
            />
          ))}
        </g>
        {CLOUDS.map((c, i) => (
          <CloudShape
            key={i}
            x={((c.x + frame * c.v) % 1500) - 250}
            y={c.y - (gold ? frame * c.v * 0.8 : 0)}
            s={c.s}
            opacity={0.85}
          />
        ))}
        {STARS.map((s, i) => (
          <polygon
            key={i}
            points={starPoints(5, s.s, s.s * 0.45)}
            fill={C.gold}
            stroke="#fff"
            strokeWidth={2}
            opacity={0.5 + 0.5 * Math.sin(frame * 0.25 + s.ph)}
            transform={`translate(${s.x} ${s.y}) rotate(${frame * 2 + i * 20})`}
          />
        ))}
      </FxLayer>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number; dur?: number; color?: string; peak?: number }> = ({
  at,
  dur = 6,
  color = '#fff',
  peak = 1,
}) => {
  const frame = useCurrentFrame();
  const o = ip(frame, [at, at + 2, at + dur], [0, peak, 0]);
  return <AbsoluteFill style={{ backgroundColor: color, opacity: o, pointerEvents: 'none' }} />;
};

const Wipe: React.FC<{ from: number; to: number; color: string; out?: boolean }> = ({
  from,
  to,
  color,
  out,
}) => {
  const frame = useCurrentFrame();
  const x = out ? ip(frame, [from, to], [0, 1400]) : ip(frame, [from, to], [-1400, 0]);
  if (out && frame >= to) return null;
  if (!out && frame < from) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        transform: `translateX(${x}px) skewX(-14deg)`,
        pointerEvents: 'none',
      }}
    />
  );
};

const RankNum: React.FC<{
  n: string;
  color: string;
  glow: string;
  size?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ n, color, glow, size = 400, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  const sc = interpolate(p, [0, 1], [3, 1]);
  const op = ip(frame - delay, [0, 3], [0, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        ...outlineText,
        fontSize: size,
        color,
        WebkitTextStroke: '12px #0a0a14',
        textShadow: `0 0 70px ${glow}, 0 14px 0 #0a0a14`,
        transform: `scale(${sc}) rotate(${(1 - p) * -12}deg)`,
        opacity: op,
        ...style,
      }}
    >
      {n}
    </div>
  );
};

const Title: React.FC<{ text: string; sub?: string; color: string; delay?: number }> = ({
  text,
  sub,
  color,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 10, stiffness: 170 } });
  return (
    <div
      style={{
        position: 'absolute',
        left: 500,
        right: 50,
        top: 250,
        transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * 6}deg)`,
        transformOrigin: 'left center',
        opacity: ip(frame - delay, [0, 2], [0, 1]),
      }}
    >
      <p style={{ ...outlineText, fontSize: 100, color, margin: 0 }}>{text}</p>
      {sub ? (
        <p
          style={{
            ...outlineText,
            fontSize: 46,
            color: C.white,
            WebkitTextStroke: '6px #0a0a14',
            marginTop: 14,
          }}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
};

type CapWord = { t: string; h?: boolean };
const Caption: React.FC<{ words: CapWord[]; delay?: number; top?: number; size?: number }> = ({
  words,
  delay = 0,
  top = 1450,
  size = 70,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '6px 18px',
      }}
    >
      {words.map((w, i) => {
        const lf = frame - delay - i * 3;
        const p = spring({ frame: lf, fps, config: { damping: 11, stiffness: 180 } });
        const rot = w.h ? (1 - p) * -8 - 2 : 0;
        return (
          <span
            key={i}
            style={{
              ...outlineText,
              display: 'inline-block',
              fontSize: size * (w.h ? 1.12 : 1),
              color: w.h ? C.gold : C.white,
              WebkitTextStroke: '6px #0a0a14',
              letterSpacing: 2,
              opacity: ip(lf, [0, 2], [0, 1]),
              transform: `scale(${0.7 + 0.3 * p}) rotate(${rot}deg)`,
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

const Stage: React.FC<{
  scale?: number;
  rot?: number;
  tx?: number;
  ty?: number;
  origin?: string;
  children?: React.ReactNode;
}> = ({ scale = 1, rot = 0, tx = 0, ty = 0, origin = '540px 1000px', children }) => (
  <AbsoluteFill
    style={{
      transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rot}deg)`,
      transformOrigin: origin,
    }}
  >
    {children}
  </AbsoluteFill>
);

const Fist: React.FC<{ x: number; y: number; s: number; skin: string }> = ({ x, y, s, skin }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={0} r={90} fill={skin} stroke="#7a3a22" strokeWidth={7} />
    {[-62, -21, 21, 62].map((fx, i) => (
      <circle key={i} cx={fx} cy={-78} r={32} fill={skin} stroke="#7a3a22" strokeWidth={7} />
    ))}
    <circle cx={-88} cy={10} r={34} fill={skin} stroke="#7a3a22" strokeWidth={7} />
    <path d="M-50 -30 Q0 -10 50 -30" stroke="#7a3a22" strokeWidth={6} fill="none" />
  </g>
);

// =============================================================================
// LUFFY (original simplified SVG illustration, all gears)
// =============================================================================
const Luffy: React.FC<{
  gear: Gear;
  expression?: Expr;
  pose?: Pose;
  arm?: number;
  x: number;
  y: number;
  w: number;
  sx?: number;
  sy?: number;
  rot?: number;
  opacity?: number;
  silhouette?: boolean;
  ghost?: boolean;
}> = ({
  gear,
  expression = 'smile',
  pose = 'idle',
  arm = 0,
  x,
  y,
  w,
  sx = 1,
  sy = 1,
  rot = 0,
  opacity = 1,
  silhouette = false,
}) => {
  const frame = useCurrentFrame();
  const h = (w * 840) / 800;
  const white = gear === '5' || gear === 'zoan';
  const skin = gear === '2' ? '#E8795A' : '#D99B72';
  const hairC = white ? '#FFFFFF' : '#171313';
  const vest = gear === '5' ? '#FFFFFF' : gear === 'zoan' ? '#FFF3CE' : '#D92F35';
  const shorts = gear === '5' ? '#F2F7FF' : gear === 'zoan' ? '#FFE9B0' : '#2369B4';
  const sash = white ? '#FFE27A' : '#F5C542';
  const g4 = gear === '4';
  const armCol = g4 ? '#1b1024' : skin;
  const breath = 1 + Math.sin(frame * 0.3) * 0.012;
  const wob = Math.sin(frame * 0.35) * 6;

  let L: [number, number];
  let R: [number, number];
  switch (pose) {
    case 'fight':
      L = [165, 415 + wob];
      R = [435, 455 - wob];
      break;
    case 'point':
      L = [170, 500 + wob];
      R = [495, 300];
      break;
    case 'cheer':
      L = [140, 240 + wob];
      R = [460, 240 - wob];
      break;
    default:
      L = [170, 500 + wob];
      R = [430, 500 - wob];
  }
  let rw = g4 ? 54 : 42;
  let fr = g4 ? 36 : 30;
  if (gear === '3') {
    R = [R[0] + arm * 70, R[1] + arm * 50];
    rw = 42 + arm * 120;
    fr = 30 + arm * 105;
  } else if (arm > 0) {
    R = [375 + (R[0] - 375) * (1 + arm * 1.6), 355 + (R[1] - 355) * (1 + arm * 1.6)];
  }
  const lw = g4 ? 54 : 42;
  const lr = g4 ? 36 : 30;

  const brows: Record<Expr, [number, number, number, number, number, number, number, number]> = {
    smile: [245, 220, 278, 212, 355, 220, 322, 212],
    determined: [240, 212, 277, 228, 360, 212, 323, 228],
    battle: [238, 205, 278, 230, 362, 205, 322, 230],
    excited: [245, 205, 278, 198, 355, 205, 322, 198],
    laugh: [245, 208, 278, 202, 355, 208, 322, 202],
  };
  const b = brows[expression];
  const closedEyes = expression === 'laugh';

  const mouth = () => {
    if (expression === 'determined')
      return <path d="M268 298 Q300 292 332 298" stroke="#3a0f14" strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (expression === 'battle')
      return (
        <g>
          <path d="M262 292 Q300 280 338 292 L330 322 Q300 334 270 322 Z" fill="#3a0f14" />
          <path d="M266 292 Q300 283 334 292 L331 301 Q300 293 269 301 Z" fill="#fff" />
        </g>
      );
    if (expression === 'excited' || expression === 'laugh')
      return (
        <g>
          <path d="M244 278 Q300 360 356 278 Z" fill="#4a1218" />
          <ellipse cx={300} cy={322} rx={26} ry={13} fill="#FF7A8A" />
          <path d="M250 280 L350 280 L344 294 L256 294 Z" fill="#fff" />
        </g>
      );
    return (
      <g>
        <path d="M252 285 Q300 345 348 285 Z" fill="#4a1218" />
        <path d="M262 287 L338 287 L333 298 L267 298 Z" fill="#fff" />
      </g>
    );
  };

  return (
    <svg
      viewBox="-100 -20 800 840"
      width={w}
      height={h}
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        transform: `rotate(${rot}deg) scale(${sx}, ${sy})`,
        transformOrigin: '50% 90%',
        opacity,
        overflow: 'visible',
        filter: silhouette ? 'brightness(0) invert(1) drop-shadow(0 0 30px #FFD447)' : undefined,
      }}
    >
      <g transform={`translate(300 760) scale(1 ${breath}) translate(-300 -760)`}>
        {/* back clouds */}
        {white && (
          <g fill={gear === '5' ? '#fff' : '#FFF4D6'} opacity={0.95}>
            <circle cx={200} cy={360} r={52 + Math.sin(frame * 0.2) * 5} />
            <circle cx={400} cy={360} r={52 + Math.cos(frame * 0.2) * 5} />
            <circle cx={150} cy={430} r={36} />
            <circle cx={450} cy={430} r={36} />
            <circle cx={300} cy={680} r={70 + Math.sin(frame * 0.25) * 6} opacity={0.8} />
          </g>
        )}
        {/* legs */}
        <rect x={232} y={590} width={56} height={150} rx={22} fill={skin} />
        <rect x={312} y={590} width={56} height={150} rx={22} fill={skin} />
        <ellipse cx={258} cy={750} rx={40} ry={14} fill="#A66A3F" />
        <ellipse cx={342} cy={750} rx={40} ry={14} fill="#A66A3F" />
        {/* shorts */}
        <path d="M222 500 L378 500 L392 612 L305 612 L300 572 L295 612 L208 612 Z" fill={shorts} />

        {/* torso + arms (gear 4 is wider and more muscular) */}
        <g
          transform={
            g4
              ? 'translate(300 420) scale(1.3 1.12) translate(-300 -420)'
              : undefined
          }
        >
          <rect x={225} y={330} width={150} height={190} rx={45} fill={skin} />
          <path d="M225 345 Q225 330 245 330 L285 330 L290 500 L225 500 Z" fill={vest} />
          <path d="M375 345 Q375 330 355 330 L315 330 L310 500 L375 500 Z" fill={vest} />
          <rect x={215} y={480} width={170} height={34} rx={14} fill={sash} />
          {g4 && (
            <g>
              <rect x={225} y={330} width={150} height={190} rx={45} fill="#1b1024" opacity={0.82} stroke={C.red} strokeWidth={4} />
              <path d="M255 360 Q300 400 345 360" stroke={C.purple} strokeWidth={5} fill="none" opacity={0.8} />
              <path d="M262 420 Q300 455 338 420" stroke={C.red} strokeWidth={5} fill="none" opacity={0.8} />
            </g>
          )}
          {/* left arm */}
          <line x1={228} y1={358} x2={L[0]} y2={L[1]} stroke={armCol} strokeWidth={lw} strokeLinecap="round" />
          {g4 && <line x1={228} y1={358} x2={L[0]} y2={L[1]} stroke={C.red} strokeWidth={5} strokeLinecap="round" opacity={0.7} />}
          <circle cx={L[0]} cy={L[1]} r={lr} fill={armCol} />
          {/* right arm */}
          <line x1={372} y1={358} x2={R[0]} y2={R[1]} stroke={armCol} strokeWidth={rw} strokeLinecap="round" />
          {g4 && <line x1={372} y1={358} x2={R[0]} y2={R[1]} stroke={C.purple} strokeWidth={5} strokeLinecap="round" opacity={0.7} />}
          <circle cx={R[0]} cy={R[1]} r={fr} fill={armCol} />
          {pose === 'point' && (
            <rect x={R[0] - 6} y={R[1] - fr - 34} width={22} height={50} rx={11} fill={armCol} transform={`rotate(-20 ${R[0]} ${R[1]})`} />
          )}
          {gear === '3' && arm > 0.3 && (
            <circle cx={R[0]} cy={R[1]} r={fr} fill="none" stroke="#fff" strokeWidth={5} opacity={0.35} />
          )}
        </g>

        {/* head */}
        <circle cx={210} cy={252} r={16} fill={skin} />
        <circle cx={390} cy={252} r={16} fill={skin} />
        {/* hair behind face */}
        {white ? (
          <g fill={hairC} stroke="#cfd8e8" strokeWidth={3}>
            <path d="M208 200 Q130 270 160 380 Q200 310 218 262 Z" />
            <path d="M392 200 Q470 270 440 380 Q400 310 382 262 Z" />
            <path d="M208 200 L190 150 L230 180 L255 125 L290 170 L330 125 L355 180 L400 150 L392 200 Z" />
          </g>
        ) : (
          <g fill={hairC}>
            <path d="M208 200 L188 150 L230 180 L255 130 L290 170 L330 130 L355 180 L400 150 L392 200 Z" />
            <path d="M208 205 L196 262 L222 240 Z" />
            <path d="M392 205 L404 262 L378 240 Z" />
          </g>
        )}
        <ellipse cx={300} cy={245} rx={90} ry={100} fill={skin} />
        {gear === '2' && <ellipse cx={300} cy={245} rx={90} ry={100} fill="#ff3b2a" opacity={0.18} />}
        {/* brows */}
        <line x1={b[0]} y1={b[1]} x2={b[2]} y2={b[3]} stroke="#171313" strokeWidth={10} strokeLinecap="round" />
        <line x1={b[4]} y1={b[5]} x2={b[6]} y2={b[7]} stroke="#171313" strokeWidth={10} strokeLinecap="round" />
        {/* eyes */}
        {closedEyes ? (
          <g stroke="#171313" strokeWidth={8} fill="none" strokeLinecap="round">
            <path d="M248 242 Q262 224 276 242" />
            <path d="M324 242 Q338 224 352 242" />
          </g>
        ) : (
          <g>
            <ellipse cx={262} cy={238} rx={expression === 'excited' ? 16 : 13} ry={expression === 'excited' ? 22 : 18} fill="#171313" />
            <ellipse cx={338} cy={238} rx={expression === 'excited' ? 16 : 13} ry={expression === 'excited' ? 22 : 18} fill="#171313" />
            <circle cx={266} cy={231} r={5} fill="#fff" />
            <circle cx={342} cy={231} r={5} fill="#fff" />
          </g>
        )}
        <line x1={248} y1={266} x2={266} y2={276} stroke="#8a4b2f" strokeWidth={4} strokeLinecap="round" />
        <path d="M297 262 Q300 272 306 265" stroke="#a8663f" strokeWidth={4} fill="none" strokeLinecap="round" />
        {mouth()}
        {/* straw hat */}
        <path d="M205 162 Q205 68 300 68 Q395 68 395 162 Z" fill="#F2CB5E" />
        <path d="M206 150 Q300 178 394 150 L394 170 Q300 198 206 170 Z" fill="#D92F35" />
        <ellipse cx={300} cy={166} rx={152} ry={30} fill="#E9B94B" stroke="#B98A28" strokeWidth={4} />
        <path d="M206 150 Q300 178 394 150 L394 170 Q300 198 206 170 Z" fill="#D92F35" />
        <ellipse cx={300} cy={150} rx={95} ry={8} fill="#fff" opacity={0.18} />
        {/* front clouds */}
        {white && (
          <g fill={gear === '5' ? '#fff' : '#FFF4D6'} opacity={0.95}>
            <circle cx={232} cy={338} r={34 + Math.sin(frame * 0.3) * 4} />
            <circle cx={368} cy={338} r={34 + Math.cos(frame * 0.3) * 4} />
          </g>
        )}
      </g>
    </svg>
  );
};

// =============================================================================
// SCENES
// =============================================================================
const HOOK_COLORS = [C.red, C.orange, C.blue, C.purple, C.gold];
const HOOK_NUMS = ['#1', '#2', '#3', '#4', '#5'];

const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cs = ip(f, [0, 22], [2.8, 1], Easing.out(Easing.cubic));
  const [sx, sy] = shake(f, ip(f, [6, 10, 18], [0, 22, 0]));
  const accent = HOOK_COLORS[Math.floor(f / 5) % 5];
  const accent2 = HOOK_COLORS[(Math.floor(f / 5) + 2) % 5];
  const tp = spring({ frame: f - 8, fps, config: { damping: 8, stiffness: 200 } });
  const numOp = ip(f, [14, 17, 36, 40], [0, 1, 1, 0]);

  return (
    <AbsoluteFill>
      <Stage scale={cs} rot={ip(f, [0, 45], [-4, 3])} tx={sx} ty={sy} origin="540px 900px">
        <DarkBg accent={accent} accent2={accent2} speed={2.5} />
        <FxLayer>
          <circle cx={540} cy={1000} r={ip(f, [6, 30], [60, 600])} fill={accent} opacity={ip(f, [6, 12, 30], [0, 0.35, 0])} />
          <Burst x={540} y={1000} size={620} color={C.orange} p={ip(f, [6, 22], [0, 1])} spikes={14} />
          <Burst x={540} y={1000} size={420} color={C.gold} p={ip(f, [8, 24], [0, 1])} spikes={10} rot={10} />
          <EnergyRing cx={540} cy={1000} r={360} color={C.red} width={12} />
          <EnergyRing cx={540} cy={1000} r={460} color={C.blue} dir={-1} width={8} />
        </FxLayer>
        <Luffy gear="1" expression="determined" pose="fight" x={540} y={1030} w={700} />
        {HOOK_NUMS.map((n, i) => {
          const a = ((i * 72 + f * 8) * Math.PI) / 180;
          const px = 540 + Math.cos(a) * 380;
          const py = 1030 + Math.sin(a) * 420;
          const pulse = 1 + 0.15 * Math.sin(f * 0.8 + i);
          return (
            <div
              key={n}
              style={{
                position: 'absolute',
                left: px,
                top: py,
                transform: `translate(-50%,-50%) scale(${pulse})`,
                ...outlineText,
                fontSize: 150,
                color: HOOK_COLORS[i],
                WebkitTextStroke: '10px #0a0a14',
                textShadow: `0 0 40px ${HOOK_COLORS[i]}`,
                opacity: numOp,
              }}
            >
              {n}
            </div>
          );
        })}
      </Stage>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 200,
          textAlign: 'center',
          transform: `scale(${interpolate(tp, [0, 1], [2.2, 1])}) rotate(${(1 - tp) * 8}deg)`,
          opacity: ip(f, [8, 10], [0, 1]),
        }}
      >
        <p style={{ ...outlineText, fontSize: 150, color: C.white, margin: 0 }}>LUFFY&apos;S</p>
        <p style={{ ...outlineText, fontSize: 118, color: C.gold, margin: 0, textShadow: '0 0 50px #FF8A24, 0 8px 0 #0a0a14' }}>
          TOP 5 GEARS!
        </p>
      </div>
      <Flash at={0} dur={6} color={C.white} peak={0.7} />
      <Wipe from={38} to={44} color={C.orange} />
    </AbsoluteFill>
  );
};

const SceneGear3: React.FC = () => {
  const f = useCurrentFrame();
  const arm = ip(f, [6, 28], [0, 1], Easing.out(Easing.back(1.7)));
  const [sx, sy] = shake(f, ip(f, [24, 27, 36], [0, 14, 0]));
  const fistT = ip(f, [18, 34], [0, 1], Easing.in(Easing.cubic));
  const fistS = interpolate(fistT, [0, 1], [0.4, 2.6]);
  const fistX = interpolate(fistT, [0, 1], [760, 600]);
  const fistY = interpolate(fistT, [0, 1], [1100, 1250]);
  const fistOp = ip(f, [18, 21, 33, 37], [0, 1, 1, 0]);

  return (
    <AbsoluteFill>
      <Stage scale={ip(f, [0, 6], [1.3, 1], Easing.out(Easing.cubic)) + ip(f, [28, 39], [0, 0.08])} tx={sx} ty={sy + 20}>
        <DarkBg accent={C.orange} accent2={C.gold} speed={1.5} />
        <FxLayer>
          <Burst x={560} y={1150} size={560} color={C.orange} p={ip(f, [24, 38], [0, 1])} spikes={14} stroke={C.gold} />
          <Burst x={540} y={1000} size={300} color={C.gold} p={ip(f, [26, 39], [0, 1])} spikes={10} rot={15} />
        </FxLayer>
        <Luffy gear="3" expression="battle" pose="fight" arm={arm} x={470} y={1030} w={700} />
        <FxLayer>
          <g opacity={fistOp}>
            <Fist x={fistX} y={fistY} s={fistS} skin="#D99B72" />
          </g>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const d = ip(f, [26, 38], [60, 460]);
            return (
              <circle
                key={i}
                cx={600 + Math.cos(a) * d}
                cy={1200 + Math.sin(a) * d}
                r={ip(f, [26, 38], [12, 2])}
                fill={C.gold}
                opacity={ip(f, [26, 28, 38], [0, 1, 0])}
              />
            );
          })}
        </FxLayer>
      </Stage>
      <RankNum n="#5" color={C.gold} glow={C.orange} size={400} style={{ left: 50, top: 170 }} />
      <Title text="GEAR 3" sub="INFLATED LIMBS" color={C.orange} delay={6} />
      <Caption words={[{ t: 'GIANT-SIZED', h: true }, { t: 'ATTACKS', h: true }]} delay={12} />
      <Flash at={27} dur={7} color={C.white} peak={0.8} />
      <Wipe from={0} to={5} color="#24133D" out />
      <Wipe from={34} to={39} color="#24133D" />
    </AbsoluteFill>
  );
};

const SceneGear4: React.FC = () => {
  const f = useCurrentFrame();
  const merge = ip(f, [16, 34], [0, 1], Easing.inOut(Easing.cubic));
  const sphereR = ip(f, [28, 40], [0, 170], Easing.out(Easing.back(1.5)));
  const radius = interpolate(merge, [0, 1], [380, 0]);

  return (
    <AbsoluteFill>
      <Stage scale={1.04 + f * 0.0015} rot={ip(f, [0, 40], [-2, 2])} origin="540px 1000px">
        <DarkBg accent={C.red} accent2={C.purple} speed={1.2} />
        <FxLayer>
          <circle cx={540} cy={1020} r={380} fill={C.purple} opacity={0.14} />
          <EnergyRing cx={540} cy={1020} r={350} color={C.red} width={12} />
          <EnergyRing cx={540} cy={1020} r={430} color={C.purple} dir={-1} width={10} />
          <Burst x={540} y={1000} size={520} color={C.purple} p={ip(f, [0, 14], [0, 1])} spikes={12} />
        </FxLayer>
        <Luffy gear="4" expression="determined" pose="fight" x={540} y={1030} w={700} />
        <FxLayer>
          {Array.from({ length: 14 }, (_, i) => {
            const a1 = f * 0.3 + i * 0.32;
            const a2 = f * 0.3 + i * 0.32 + Math.PI;
            const fade = 1 - i / 16;
            const on = ip(f, [12, 18], [0, 1]) * (1 - ip(f, [34, 38], [0, 1]));
            return (
              <g key={i} opacity={fade * on}>
                <circle cx={540 + Math.cos(a1) * radius} cy={1010 + Math.sin(a1) * radius} r={26 - i} fill={C.orange} style={{ filter: `drop-shadow(0 0 14px ${C.red})` }} />
                <circle cx={540 + Math.cos(a2) * radius} cy={1010 + Math.sin(a2) * radius} r={26 - i} fill="#2a0f4a" stroke={C.purple} strokeWidth={4} />
              </g>
            );
          })}
          {sphereR > 0 && (
            <g opacity={0.9}>
              <circle cx={540} cy={1010} r={sphereR * 1.5} fill={C.gold} opacity={0.25} />
              <circle cx={540} cy={1010} r={sphereR} fill="#fff" style={{ filter: `drop-shadow(0 0 40px ${C.gold})` }} />
              <circle cx={540} cy={1010} r={sphereR * 0.65} fill={C.gold} />
            </g>
          )}
        </FxLayer>
      </Stage>
      <RankNum n="#4" color="#FF5A6A" glow={C.purple} size={400} style={{ left: 50, top: 170 }} />
      <Title text="GEAR 4" sub="POWER + HAKI" color={C.red} delay={6} />
      <Caption words={[{ t: 'PERFECT', h: true }, { t: 'BALANCE', h: true }]} delay={16} />
      <Flash at={34} dur={6} color={C.white} peak={0.9} />
      <Wipe from={0} to={5} color="#24133D" out />
      <Wipe from={34} to={39} color={C.red} />
    </AbsoluteFill>
  );
};

const SceneGear2: React.FC = () => {
  const f = useCurrentFrame();
  const [vx, vy] = shake(f, 5);
  const steam = [
    [360, 800], [720, 800], [300, 1000], [780, 1000], [380, 1250], [700, 1250],
    [540, 760], [250, 900], [830, 900], [540, 1380],
  ];
  return (
    <AbsoluteFill>
      <Stage scale={ip(f, [0, 8], [1.35, 1], Easing.out(Easing.cubic))} tx={Math.sin(f * 0.3) * 25}>
        <DarkBg accent={C.red} accent2={C.orange} speed={2.8} />
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 55%, rgba(241,39,63,${0.45 + 0.15 * Math.sin(f * 0.6)}) 0%, rgba(241,39,63,0) 55%)`,
          }}
        />
        {[3, 2, 1].map((k) => (
          <Luffy key={k} gear="2" expression="determined" pose="fight" x={540 - k * 70} y={1030} w={700} opacity={0.2 / (k * 0.6)} />
        ))}
        <Luffy gear="2" expression="determined" pose="fight" x={540 + vx} y={1030 + vy} w={700} />
        <FxLayer>
          {steam.map(([sx, sy], i) => (
            <SteamCloud key={i} x={sx} y={sy} t={(f - 8 - i * 2) / 18} />
          ))}
          <Burst x={540} y={1000} size={480} color={C.orange} p={ip(f, [0, 12], [0, 1])} spikes={16} />
        </FxLayer>
      </Stage>
      <RankNum n="#3" color={C.orange} glow={C.red} size={400} style={{ left: 50, top: 170 }} />
      <Title text="GEAR 2" sub="EARLY POWER-UP" color={C.red} delay={5} />
      <Caption words={[{ t: 'MOST' , h: true}, { t: 'IMPORTANT', h: true }, { t: 'POWER-UP' }]} delay={10} />
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: ip(f, [30, 39], [0, 1]), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

const SceneZoan: React.FC = () => {
  const f = useCurrentFrame();
  const reveal = f >= 12;
  const punch = ip(f, [12, 18], [0.12, 0], Easing.out(Easing.cubic));
  const auraR = ip(f, [12, 40], [220, 520]);
  return (
    <AbsoluteFill>
      <Stage scale={1 + f * 0.0025 + punch} origin="540px 1000px">
        <SkyBg gold />
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 54%, rgba(255,255,255,${reveal ? 0.9 : 0.3}) 0%, rgba(255,226,140,0.35) 38%, rgba(255,226,140,0) 62%)`,
          }}
        />
        <FxLayer>
          <circle cx={540} cy={1010} r={auraR + Math.sin(f * 0.5) * 14} fill="#fff" opacity={reveal ? 0.55 : 0} />
          {[0, 1, 2].map((i) => {
            const t = ((f * 7 + i * 80) % 480) / 480;
            return (
              <circle key={i} cx={540} cy={1010} r={200 + t * 500} fill="none" stroke={C.gold} strokeWidth={10 * (1 - t) + 2} opacity={reveal ? 1 - t : 0} />
            );
          })}
          {PARTICLES.slice(0, 24).map((p, i) => {
            const a = f * 0.05 + p.ph;
            return (
              <circle key={i} cx={540 + Math.cos(a + i) * (260 + p.s * 80)} cy={1010 + Math.sin(a + i) * (320 + p.s * 40) - f * 2} r={p.r} fill={C.gold} opacity={0.8} style={{ filter: `drop-shadow(0 0 8px ${C.gold})` }} />
            );
          })}
        </FxLayer>
        <Luffy gear="zoan" expression="smile" pose="idle" x={540} y={1030} w={700} silhouette={!reveal} opacity={f < 5 ? 0 : 1} />
        <FxLayer>
          <Burst x={540} y={1010} size={560} color="#fff" p={ip(f, [12, 28], [0, 1])} spikes={16} />
          {[0, 1, 2, 3].map((i) => (
            <CloudShape key={i} x={80 + i * 270} y={1500 - ip(f, [10, 45], [0, 220]) - (i % 2) * 60} s={0.9} fill="#fff" opacity={0.75} />
          ))}
        </FxLayer>
      </Stage>
      <RankNum n="#2" color={C.gold} glow="#fff" size={400} style={{ left: 50, top: 170 }} />
      <Title text="MYTHICAL ZOAN" sub="NEW TRANSFORMATION" color={C.gold} delay={4} />
      <Caption words={[{ t: 'MYTHICAL', h: true }, { t: 'ZOAN', h: true }, { t: 'POWERS' }]} delay={18} />
      <Flash at={11} dur={8} color={C.white} peak={1} />
      <Flash at={39} dur={6} color={C.white} peak={1} />
    </AbsoluteFill>
  );
};

const SceneGear5: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = f >= 14;
  const lp = spring({ frame: f - 14, fps, config: { damping: 6, stiffness: 150, mass: 0.7 } });
  const bounce = Math.sin(f * 0.6) * 0.5;
  const armOut = f < 40 ? ip(f, [24, 34], [0, 1], Easing.out(Easing.back(3))) : ip(f, [40, 46], [1, 0.2]);

  // big #1: center -> small top-left -> enormous behind Luffy
  let bx = 540;
  let by = 900;
  let bs = 1;
  let bo = 1;
  if (f >= 14 && f < 38) {
    bx = interpolate(ip(f, [14, 22], [0, 1], Easing.out(Easing.cubic)), [0, 1], [540, 240]);
    by = interpolate(ip(f, [14, 22], [0, 1], Easing.out(Easing.cubic)), [0, 1], [900, 380]);
    bs = interpolate(ip(f, [14, 22], [0, 1], Easing.out(Easing.cubic)), [0, 1], [1, 0.45]);
  } else if (f >= 38) {
    const t = ip(f, [38, 46], [0, 1], Easing.out(Easing.back(1.4)));
    bx = interpolate(t, [0, 1], [240, 540]);
    by = interpolate(t, [0, 1], [380, 1000]);
    bs = interpolate(t, [0, 1], [0.45, 1.25]);
    bo = interpolate(t, [0, 1], [1, 0.6]);
  }
  const [sx, sy] = shake(f, ip(f, [14, 16, 24], [0, 16, 0]));

  return (
    <AbsoluteFill>
      <Stage
        scale={f < 14 ? 1 : ip(f, [14, 18, 28], [1.25, 1.25, 1], Easing.out(Easing.cubic)) + ip(f, [44, 50], [0, 0.1])}
        tx={sx}
        ty={sy + Math.abs(Math.sin(f * 0.4)) * -8}
      >
        <SkyBg />
        <div
          style={{
            position: 'absolute',
            left: bx,
            top: by,
            transform: `translate(-50%,-50%) scale(${bs})`,
            ...outlineText,
            fontSize: 860,
            color: C.gold,
            WebkitTextStroke: '18px #0a0a14',
            textShadow: '0 0 90px #fff, 0 20px 0 #0a0a14',
            opacity: bo,
          }}
        >
          #1
        </div>
        <FxLayer>
          {[0, 1, 2].map((i) => {
            const t = ip(f, [30 + i * 4, 48], [0, 1]);
            return (
              <circle key={i} cx={540} cy={1010} r={120 + t * 650} fill="none" stroke={i % 2 ? '#fff' : C.gold} strokeWidth={16 * (1 - t) + 2} opacity={f >= 30 ? 1 - t : 0} />
            );
          })}
          <Burst x={540} y={1010} size={640} color={C.gold} p={ip(f, [30, 46], [0, 1])} spikes={16} stroke="#fff" />
          <Burst x={820} y={880} size={150} color="#fff" p={ip(f, [24, 34], [0, 1])} spikes={8} stroke={C.ink} />
          <Burst x={250} y={1250} size={130} color={C.gold} p={ip(f, [28, 38], [0, 1])} spikes={8} stroke={C.ink} />
        </FxLayer>
        {reveal && (
          <Luffy
            gear="5"
            expression={f < 24 ? 'excited' : 'laugh'}
            pose="cheer"
            arm={armOut}
            x={540}
            y={1030}
            w={700}
            sx={(0.4 + 0.6 * Math.min(lp, 1.25)) * (1 + bounce * 0.06)}
            sy={(0.4 + 0.6 * Math.min(lp, 1.25)) * (1 - bounce * 0.06)}
            rot={Math.sin(f * 0.25) * 2}
          />
        )}
        <FxLayer>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = f * 0.08 + i * 1.256;
            return (
              <CloudShape key={i} x={540 + Math.cos(a) * 400 - 80} y={1030 + Math.sin(a) * 300} s={0.6} opacity={0.85} />
            );
          })}
        </FxLayer>
      </Stage>
      <Sequence from={0} durationInFrames={14}>
        <Title text="GEAR 5" color={C.white} delay={2} />
      </Sequence>
      {f >= 14 && <Title text="GEAR 5" sub="NUMBER ONE" color={C.white} delay={14} />}
      <Sequence from={20} durationInFrames={18}>
        <Caption words={[{ t: 'MOST', h: true }, { t: 'CREATIVE', h: true }]} delay={0} />
      </Sequence>
      <Sequence from={38} durationInFrames={12}>
        <Caption words={[{ t: 'THE' }, { t: 'TOP', h: true }, { t: 'SPOT', h: true }]} delay={0} />
      </Sequence>
      <Flash at={11} dur={9} color={C.white} peak={1} />
      <Wipe from={44} to={49} color="#ffffff" />
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tp = spring({ frame: f, fps, config: { damping: 9, stiffness: 160 } });
  const bp = spring({ frame: f - 14, fps, config: { damping: 8, stiffness: 150 } });
  const cp = spring({ frame: f - 24, fps, config: { damping: 7, stiffness: 190 } });
  const pulse = 1 + (f > 24 ? 0.08 * Math.sin(f * 0.7) : 0);
  const arrowY = Math.abs(Math.sin(f * 0.4)) * 20;
  const positions: { n: string; x: number; y: number; size: number; c: string }[] = [
    { n: '#1', x: 540, y: 540, size: 230, c: C.gold },
    { n: '#2', x: 140, y: 820, size: 120, c: '#FFF3C4' },
    { n: '#3', x: 140, y: 1040, size: 120, c: '#FFC27A' },
    { n: '#4', x: 940, y: 820, size: 120, c: '#FF7A8A' },
    { n: '#5', x: 940, y: 1040, size: 120, c: '#FFB66E' },
  ];
  const ringT = ip(f, [33, 40], [0, 1]);

  return (
    <AbsoluteFill>
      <Stage scale={1 + ip(f, [34, 40], [0, 0.12], Easing.in(Easing.cubic))} origin="540px 900px">
        <SkyBg />
        <Luffy gear="5" expression="excited" pose={f < 8 ? 'cheer' : 'point'} x={540} y={930} w={600} sy={1 + Math.sin(f * 0.5) * 0.02} />
        <FxLayer>
          {STARS.slice(0, 6).map((s, i) => (
            <polygon
              key={i}
              points={starPoints(5, s.s * 1.3, s.s * 0.6)}
              fill={C.gold}
              stroke={C.ink}
              strokeWidth={3}
              transform={`translate(${s.x} ${s.y - Math.sin(f * 0.2 + s.ph) * 20}) rotate(${f * 3 + i * 30})`}
              opacity={0.9}
            />
          ))}
        </FxLayer>
        {positions.map((p, i) => (
          <div
            key={p.n}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              ...outlineText,
              fontSize: p.size,
              color: p.c,
              WebkitTextStroke: i === 0 ? '12px #0a0a14' : '9px #0a0a14',
              textShadow: i === 0 ? '0 0 60px #fff, 0 10px 0 #0a0a14' : '0 0 30px rgba(255,255,255,.7), 0 6px 0 #0a0a14',
              transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * Math.min(spring({ frame: f - i * 2, fps, config: { damping: 9 } }), 1.2)) * (i === 0 ? pulse : 1 + (f > 24 ? 0.05 * Math.sin(f * 0.7 + i) : 0))})`,
              opacity: ip(f, [i * 2, i * 2 + 3], [0, 1]),
            }}
          >
            {p.n}
          </div>
        ))}
      </Stage>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 200,
          textAlign: 'center',
          transform: `scale(${0.7 + 0.3 * tp})`,
          opacity: ip(f, [0, 3], [0, 1]),
        }}
      >
        <p style={{ ...outlineText, fontSize: 118, color: C.white, margin: 0 }}>WHAT DO</p>
        <p style={{ ...outlineText, fontSize: 118, color: C.gold, margin: 0 }}>YOU THINK?</p>
      </div>

      {/* comment bubble */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 1275,
          width: 860,
          height: 200,
          transformOrigin: '20% 100%',
          transform: `scale(${Math.min(bp, 1.15)})`,
          opacity: ip(f, [14, 16], [0, 1]),
        }}
      >
        <svg width={860} height={240} viewBox="0 0 860 240" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M70 6 H790 Q850 6 850 66 V134 Q850 194 790 194 H260 L170 238 L190 194 H70 Q10 194 10 134 V66 Q10 6 70 6 Z" fill="#fff" stroke={C.ink} strokeWidth={9} />
        </svg>
        <p
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 40,
            textAlign: 'center',
            margin: 0,
            fontFamily: FONT,
            fontSize: 98,
            color: C.red,
            lineHeight: 1,
          }}
        >
          YOUR RANKING?
        </p>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1490,
          textAlign: 'center',
          ...outlineText,
          fontSize: 92,
          color: C.gold,
          transform: `scale(${interpolate(Math.min(cp, 1.3), [0, 1], [2.2, 1])}) rotate(${(1 - Math.min(cp, 1)) * -6}deg)`,
          opacity: ip(f, [24, 26], [0, 1]),
        }}
      >
        COMMENT BELOW!
      </div>
      <svg
        width={80}
        height={60}
        viewBox="0 0 80 60"
        style={{ position: 'absolute', left: 500, top: 1572 + arrowY * 0.5, opacity: ip(f, [26, 28], [0, 1]) }}
      >
        <polygon points="10,5 70,5 40,55" fill={C.gold} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      </svg>

      {/* looping circular energy flash like the opening */}
      <FxLayer>
        <circle cx={540} cy={1000} r={100 + ringT * 1100} fill="none" stroke="#fff" strokeWidth={50 * (1 - ringT) + 4} opacity={ringT > 0 ? 1 - ringT * 0.4 : 0} />
      </FxLayer>
      <Flash at={36} dur={4} color={C.white} peak={1} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const LuffyTopFiveGears: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#08090F' }}>
      <Sequence from={0} durationInFrames={45}>
        <SceneHook />
      </Sequence>
      <Sequence from={45} durationInFrames={40}>
        <SceneGear3 />
      </Sequence>
      <Sequence from={85} durationInFrames={40}>
        <SceneGear4 />
      </Sequence>
      <Sequence from={125} durationInFrames={40}>
        <SceneGear2 />
      </Sequence>
      <Sequence from={165} durationInFrames={45}>
        <SceneZoan />
      </Sequence>
      <Sequence from={210} durationInFrames={50}>
        <SceneGear5 />
      </Sequence>
      <Sequence from={260} durationInFrames={40}>
        <SceneOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

export default LuffyTopFiveGears;
  const scale = interpolate(frame, [0, 60], [0.6, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#111', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{color: 'white', fontSize: 120, opacity, transform: `scale(${scale})`}}>
        Hello from my phone
      </h1>
    </AbsoluteFill>
  );
};
