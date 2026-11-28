import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing, AbsoluteFill, Sequence } from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// 70.5 s * 30 fps = 2115 frames (last frame index = 2114), 1080x1920 vertical
// =============================================================================
export const compositionConfig = {
  id: 'BlackNikaTheoryShort',
  durationInSeconds: 70.5,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// PRE-GENERATED DATA / HELPERS
// =============================================================================
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

const C = {
  bg: '#101321', shadow: '#070911', sec: '#20283C', forest: '#263D32', wood: '#71513A',
  woodHi: '#B68A59', snow: '#F1F0E8', white: '#FFF6D8', black: '#111018', red: '#8A233D',
  imu: '#241A35', bolt: '#A7C9FF', fire: '#FF9A42',
};
const DISPLAY = 'Impact, "Arial Black", "Helvetica Neue", sans-serif';
const FACE_T = 'translateY(210px) scale(.88)'; // shared by Scene 1 and the Scene 21 loop

const clampOpt = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number) =>
  interpolate(f, i, o, { ...clampOpt, easing });
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);
const shake = (f: number, amp: number, seed = 1) => ({
  x: (seededRandom(f * 3 + seed) - 0.5) * 2 * amp,
  y: (seededRandom(f * 7 + seed + 11) - 0.5) * 2 * amp,
});
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixC = (a: string, b: string, t: number) => {
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

type K = { children?: React.ReactNode };

// =============================================================================
// CAMERA, LAYERS, OVERLAYS, TITLE
// =============================================================================
type CamState = { z?: number; x?: number; y?: number; r?: number; ox?: number; oy?: number };
/** Camera: c(f) returns zoom/pan/rotation for the local frame; shk = [[startFrame,endFrame,amplitude]] */
const Cam: React.FC<K & { c: (f: number) => CamState; shk?: [number, number, number][] }> = ({ c, shk = [], children }) => {
  const f = useCurrentFrame();
  const s = c(f);
  let sx = 0, sy = 0;
  for (const [a, b, amp] of shk) {
    if (f >= a && f <= b) {
      const k = shake(f, amp * (1 - (0.5 * (f - a)) / (b - a + 1)));
      sx += k.x; sy += k.y;
    }
  }
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${(s.x ?? 0) + sx}px,${(s.y ?? 0) + sy}px) scale(${s.z ?? 1}) rotate(${s.r ?? 0}deg)`,
        transformOrigin: `${s.ox ?? 50}% ${s.oy ?? 50}%`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Layer: React.FC<K> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Overlay: React.FC<{ color: string; a: number }> = ({ color, a }) =>
  a > 0.001 ? <AbsoluteFill style={{ background: color, opacity: a }} /> : null;

const Title: React.FC<{
  text: string; at: number; out?: number; size?: number; y?: number; color?: string; shadow?: string; spacing?: number;
}> = ({ text, at, out, size = 100, y = 160, color = '#FFFFFF', shadow = `0 0 28px ${C.red}, 5px 5px 0 ${C.red}, 9px 9px 0 ${C.black}`, spacing = 2 }) => {
  const f = useCurrentFrame();
  const p = ip(f, [at, at + 8], [0, 1], Easing.out(Easing.back(2.2)));
  const o = out !== undefined ? ip(f, [out, out + 6], [1, 0]) : 1;
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', left: 150, width: 780, top: y, textAlign: 'center', transform: `scale(${0.4 + 0.6 * p})`, opacity: Math.min(1, p * 3) * o }}>
      {text.split('\n').map((t, i) => (
        <p key={i} style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 1.05, color, letterSpacing: spacing, textShadow: shadow, textTransform: 'uppercase' }}>
          {t}
        </p>
      ))}
    </div>
  );
};

/** Fig: positions a 300x500 character box with feet at (x, y) */
const Fig: React.FC<K & { x: number; y: number; s?: number; rot?: number; flip?: boolean; o?: number; filter?: string }> = ({ x, y, s = 1, rot = 0, flip = false, o = 1, filter, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 500, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${flip ? -s : s},${s})`, transformOrigin: '50% 100%', opacity: o, filter }}>
    <svg width={300} height={500} viewBox="0 0 300 500" style={{ overflow: 'visible' }}>{children}</svg>
  </div>
);

// =============================================================================
// EFFECTS
// =============================================================================
const SpeedLines: React.FC<{ color?: string; n?: number; cx?: number; cy?: number; inner?: number; op?: number }> = ({ color = '#fff', n = 48, cx = 540, cy = 960, inner = 380, op = 0.7 }) => {
  const f = useCurrentFrame();
  if (op <= 0.01) return null;
  return (
    <Layer>
      <g opacity={op}>
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2 + seededRandom(i) * 0.1;
          const r1 = inner + seededRandom(i + (f % 4) * 7) * 180;
          const r2 = r1 + 300 + seededRandom(i + 9 + (f % 3)) * 500;
          return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={color} strokeWidth={2 + seededRandom(i + 5) * 6} strokeLinecap="round" />;
        })}
      </g>
    </Layer>
  );
};

const Smoke: React.FC<{ x: number; y: number; w?: number; n?: number; color?: string; rise?: number; r?: number; op?: number }> = ({ x, y, w = 300, n = 14, color = '#0a0910', rise = 500, r = 90, op = 0.8 }) => {
  const f = useCurrentFrame();
  return (
    <Layer>
      {Array.from({ length: n }).map((_, i) => {
        const ph = ((f * 0.8 + i * 37) % 100) / 100;
        const cx = x + (seededRandom(i) - 0.5) * w + Math.sin(f * 0.1 + i) * 20;
        const cy = y - ph * rise;
        const rr = r * (0.5 + ph) * (0.6 + seededRandom(i + 3) * 0.8);
        return <circle key={i} cx={cx} cy={cy} r={rr} fill={color} opacity={(1 - ph) * op} />;
      })}
    </Layer>
  );
};

const Sparks: React.FC<{ n?: number; color?: string; x?: number; y?: number; w?: number; h?: number; speed?: number; size?: number; op?: number }> = ({ n = 30, color = C.white, x = 0, y = 0, w = 1080, h = 1920, speed = 1, size = 6, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Layer>
      {Array.from({ length: n }).map((_, i) => {
        const ph = ((f * speed * (0.6 + seededRandom(i + 1)) + seededRandom(i + 50) * 200) % 200) / 200;
        const px = x + seededRandom(i + 9) * w + Math.sin(f * 0.08 + i) * 20;
        const py = y + h - ph * h;
        return <circle key={i} cx={px} cy={py} r={size * (0.4 + seededRandom(i + 3))} fill={color} opacity={op * Math.sin(ph * Math.PI)} />;
      })}
    </Layer>
  );
};

/** Black smoke crawling along a line (e.g. up an arm), p = progress 0..1 */
const Trail: React.FC<{ p: number; x0: number; y0: number; x1: number; y1: number; n?: number; r?: number }> = ({ p, x0, y0, x1, y1, n = 12, r = 34 }) => {
  const f = useCurrentFrame();
  return (
    <Layer>
      {Array.from({ length: n }).map((_, i) => {
        const t = i / (n - 1);
        if (t > p) return null;
        return <circle key={i} cx={x0 + (x1 - x0) * t + Math.sin(f * 0.3 + i) * 8} cy={y0 + (y1 - y0) * t + Math.cos(f * 0.25 + i) * 8} r={r * (0.7 + seededRandom(i) * 0.6)} fill="#0a0910" stroke={C.red} strokeWidth={4} opacity={0.92} />;
      })}
    </Layer>
  );
};

const Bolt: React.FC<{ seed?: number; x?: number; period?: number; chance?: number; color?: string; h?: number }> = ({ seed = 1, x = 540, period = 4, chance = 0.35, color = C.bolt, h = 1300 }) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / period);
  if (seededRandom(k * 3 + seed) > chance) return null;
  let px = x + (seededRandom(k + seed) - 0.5) * 500;
  let d = `M${px} 0`;
  for (let i = 1; i <= 12; i++) {
    px += (seededRandom(k * 13 + i + seed) - 0.5) * 140;
    d += ` L${px} ${(i * h) / 12}`;
  }
  return (
    <Layer>
      <path d={d} stroke={color} strokeWidth={10} fill="none" strokeLinejoin="round" opacity={0.9} />
      <path d={d} stroke="#fff" strokeWidth={4} fill="none" strokeLinejoin="round" />
    </Layer>
  );
};

const Burst: React.FC<{ x: number; y: number; at: number; r?: number; color?: string; dur?: number; rays?: number }> = ({ x, y, at, r = 420, color = C.fire, dur = 14, rays = 12 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const t = (f - at) / dur;
  const R = r * Easing.out(Easing.cubic)(t);
  const pts = Array.from({ length: rays * 2 }).map((_, i) => {
    const a = (i * Math.PI) / rays;
    const rr = i % 2 ? R * 0.45 : R;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(' ');
  return (
    <Layer>
      <polygon points={pts} fill={color} opacity={1 - t} />
      <circle cx={x} cy={y} r={R * 0.35} fill="#fff" opacity={(1 - t) * 0.8} />
    </Layer>
  );
};

const Debris: React.FC<{ x: number; y: number; at: number; n?: number; dir?: number; spread?: number; speed?: number; color?: string; size?: number }> = ({ x, y, at, n = 18, dir = -Math.PI / 2, spread = 2.2, speed = 18, color = C.wood, size = 30 }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  return (
    <Layer>
      {Array.from({ length: n }).map((_, i) => {
        const a = dir + (seededRandom(i + 2) - 0.5) * spread;
        const v = speed * (0.35 + seededRandom(i + 7));
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.55 * t * t;
        const sz = size * (0.4 + seededRandom(i + 11));
        return <rect key={i} x={-sz / 2} y={-sz / 6} width={sz * 1.8} height={sz / 3} fill={i % 3 ? color : C.woodHi} transform={`translate(${px} ${py}) rotate(${t * (seededRandom(i + 5) - 0.5) * 40})`} />;
      })}
    </Layer>
  );
};

/** Huge dark Black Nika shadow silhouette rising from below, p = 0..1 */
const NikaShadow: React.FC<{ p: number; eyes?: number }> = ({ p, eyes = 1 }) => {
  const f = useCurrentFrame();
  if (p <= 0.001) return null;
  const ty = (1 - p) * 700;
  return (
    <Layer>
      <defs>
        <radialGradient id="nsG"><stop offset="0" stopColor={C.white} stopOpacity={0.95} /><stop offset="1" stopColor={C.white} stopOpacity={0} /></radialGradient>
        <radialGradient id="nsR"><stop offset="0" stopColor={C.red} stopOpacity={0.6} /><stop offset="1" stopColor={C.red} stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(0 ${ty})`} opacity={Math.min(1, p * 2)}>
        <ellipse cx={540} cy={800} rx={760} ry={760} fill="url(#nsR)" />
        {Array.from({ length: 14 }).map((_, i) => {
          const x = -80 + i * 90;
          const h = 500 + seededRandom(i + 4) * 500 + Math.sin(f * 0.4 + i) * 50;
          return <path key={i} d={`M${x} 1700 Q${x - 60} ${1700 - h * 0.55} ${x + 20 + Math.sin(f * 0.3 + i) * 25} ${1700 - h} Q${x + 70} ${1700 - h * 0.4} ${x + 130} 1700Z`} fill="#05040a" stroke={C.red} strokeWidth={4} />;
        })}
        <path d="M0 1700 Q60 900 540 760 Q1020 900 1080 1700Z" fill="#05040a" />
        <ellipse cx={540} cy={560} rx={300} ry={330} fill="#05040a" />
        <polygon points="250 440 180 200 360 340 420 100 540 300 660 100 720 340 900 200 830 440" fill="#05040a" />
        <g opacity={eyes}>
          <circle cx={400} cy={560} r={120} fill="url(#nsG)" />
          <circle cx={680} cy={560} r={120} fill="url(#nsG)" />
          <ellipse cx={400} cy={560} rx={70} ry={24} fill={C.white} transform="rotate(14 400 560)" />
          <ellipse cx={680} cy={560} rx={70} ry={24} fill={C.white} transform="rotate(-14 680 560)" />
          <path d="M330 740 Q540 880 750 740" stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      </g>
    </Layer>
  );
};

// =============================================================================
// BACKGROUNDS (svg is 1680 wide so camera pans never reveal edges)
// =============================================================================
const BGWrap: React.FC<K> = ({ children }) => (
  <svg width={1680} height={1920} viewBox="-300 0 1680 1920" style={{ position: 'absolute', left: -300, top: 0 }}>{children}</svg>
);

const Village: React.FC<{ dark?: number; storm?: number; ruins?: boolean; off?: number; red?: number }> = ({ dark = 0, storm = 0, ruins = false, off = 0, red = 0 }) => {
  const f = useCurrentFrame();
  return (
    <BGWrap>
      <defs>
        <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixC('#65758A', '#1b2130', storm)} /><stop offset="1" stopColor={mixC('#D8D8D0', '#4a5468', storm)} /></linearGradient>
        <linearGradient id="vGnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.forest} /><stop offset="1" stopColor="#151B20" /></linearGradient>
      </defs>
      <rect x={-300} y={0} width={1680} height={1500} fill="url(#vSky)" />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-100 + i * 420 + ((f * 0.3 + i * 90) % 60)} cy={260 + (i % 2) * 140} rx={240} ry={70} fill="#D8D8D0" opacity={0.55 * (1 - storm * 0.7)} />)}
      <g transform={`translate(${off * 0.2} 0)`}><polygon points="-300,1050 -120,700 60,860 250,600 450,900 650,640 860,920 1060,660 1380,980 1380,1200 -300,1200" fill={mixC('#3d4b57', '#10131c', storm)} /></g>
      <g transform={`translate(${off * 0.5} 0)`}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = -260 + i * 300;
          return <g key={i}><rect x={x} y={260} width={110} height={1100} fill="#4a3426" /><ellipse cx={x + 55} cy={290} rx={250} ry={170} fill={C.forest} /><ellipse cx={x + 55} cy={230} rx={170} ry={110} fill="#2f4a3b" /></g>;
        })}
      </g>
      <g transform={`translate(${off * 0.8} 0)`}>
        {[0, 1, 2].map((i) => {
          const x = -230 + i * 520;
          const tilt = ruins && i === 1 ? 6 : 0;
          return (
            <g key={i} transform={`rotate(${tilt} ${x + 200} 1330)`}>
              <rect x={x} y={1050} width={400} height={290} fill={C.wood} />
              {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={x + k * 100} y={1050} width={14} height={290} fill="#4d3626" />)}
              <polygon points={`${x - 40},1060 ${x + 200},880 ${x + 440},1060`} fill="#3A3030" />
              <rect x={x + 160} y={1180} width={80} height={160} fill="#2a1d15" />
              {ruins && i !== 1 && <polygon points={`${x + 60},1050 ${x + 140},990 ${x + 200},1050`} fill="#151B20" />}
            </g>
          );
        })}
      </g>
      <rect x={-300} y={1330} width={1680} height={700} fill="url(#vGnd)" />
      <ellipse cx={540} cy={1620} rx={700} ry={140} fill="#5a4a38" opacity={0.35} />
      <g transform={`translate(${off} 0)`}>
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-300 + i * 150} y={1540} width={34} height={230} fill={C.wood} />)}
        <rect x={-300} y={1590} width={1680} height={22} fill="#4d3626" />
        <rect x={-300} y={1680} width={1680} height={22} fill="#4d3626" />
      </g>
      <rect x={-300} y={0} width={1680} height={1920} fill={C.shadow} opacity={dark * 0.8} />
      <rect x={-300} y={0} width={1680} height={1920} fill={C.red} opacity={red * 0.3} />
    </BGWrap>
  );
};

const FirstWorld: React.FC<{ off?: number; battle?: boolean; flash?: number; dim?: number }> = ({ off = 0, battle = false, flash = 0, dim = 0 }) => {
  const f = useCurrentFrame();
  const lf = seededRandom(Math.floor(f / 5) + 4) > 0.93 ? 0.25 : 0;
  return (
    <BGWrap>
      <defs>
        <linearGradient id="fwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#252333" /><stop offset="1" stopColor="#151522" /></linearGradient>
        <radialGradient id="fwGlow"><stop offset="0" stopColor={C.red} stopOpacity={0.55} /><stop offset="1" stopColor={C.red} stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-300} y={0} width={1680} height={1920} fill="url(#fwSky)" />
      <ellipse cx={540} cy={1250} rx={900} ry={380} fill="url(#fwGlow)" />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-150 + i * 380 + ((f * 0.4) % 80)} cy={220 + (i % 3) * 170} rx={300} ry={90} fill="#1b1a28" opacity={0.85} />)}
      <g transform={`translate(${off * 0.2} 0)`}><polygon points="-300,1250 -80,780 120,1000 360,680 600,1060 820,740 1060,1040 1380,820 1380,1450 -300,1450" fill="#1d1c2b" /></g>
      <g transform={`translate(${off * 0.5} 0)`}><polygon points="-300,1350 -20,1010 200,1200 470,960 760,1220 1000,1050 1380,1250 1380,1500 -300,1500" fill="#2a2836" /></g>
      <g transform={`translate(${off * 0.8} 0)`}>
        {Array.from({ length: 8 }).map((_, i) => {
          const h = 200 + seededRandom(i + 2) * 320;
          const x = -250 + i * 210;
          return <g key={i}><rect x={x} y={1460 - h} width={70} height={h} fill="#494653" /><polygon points={`${x},${1460 - h} ${x + 70},${1460 - h - 40 * seededRandom(i + 5)} ${x + 70},${1460 - h}`} fill="#494653" />{i % 3 === 0 && <rect x={x} y={1460 - h - 40} width={210} height={40} fill="#3b3948" />}</g>;
        })}
      </g>
      <rect x={-300} y={1450} width={1680} height={500} fill="#171622" />
      {battle && Array.from({ length: 9 }).map((_, i) => <polygon key={i} points={`${-200 + i * 190},1650 ${-170 + i * 190},1590 ${-110 + i * 190},1650`} fill="#2b2937" />)}
      <rect x={-300} y={0} width={1680} height={1920} fill={C.bolt} opacity={Math.max(flash, lf)} />
      <rect x={-300} y={0} width={1680} height={1920} fill="#000" opacity={dim} />
    </BGWrap>
  );
};

// =============================================================================
// CHARACTERS (all drawn inside a 300x500 box, feet at y=500, center x=150)
// =============================================================================
type LE = 'smile' | 'confused' | 'determined' | 'blank' | 'grin' | 'rage' | 'shock';
const BROWS: Record<LE, number[][]> = {
  smile: [[106, 130, 146, 128], [194, 130, 154, 128]],
  confused: [[106, 122, 146, 126], [194, 136, 154, 132]],
  determined: [[106, 126, 146, 140], [194, 126, 154, 140]],
  blank: [[106, 132, 146, 132], [194, 132, 154, 132]],
  grin: [[106, 127, 146, 139], [194, 127, 154, 139]],
  rage: [[104, 120, 146, 142], [196, 120, 154, 142]],
  shock: [[106, 118, 146, 114], [194, 118, 154, 114]],
};

type LuffyP = { nika?: boolean; expr?: LE; glow?: number; armL?: number; armR?: number; stretch?: number; look?: number; sil?: number; aura?: number };
const Luffy: React.FC<LuffyP> = ({ nika = false, expr = 'smile', glow, armL = 14, armR = -14, stretch = 1, look = 0, sil = 0, aura = 0 }) => {
  const f = useCurrentFrame();
  const skin = nika ? '#111018' : '#DDA77D', vest = nika ? '#26222c' : '#B82D32', shorts = nika ? '#17171f' : '#315C91';
  const sash = nika ? '#4a1a26' : '#E8B83E', hair = nika ? '#060509' : '#17151A', ln = nika ? C.red : '#2a1a14';
  const g = glow ?? (nika ? 1 : 0);
  const a = nika ? 1 : aura;
  const [bl, br] = BROWS[expr];
  const lx = look * 6;
  const mouth = () => {
    switch (expr) {
      case 'smile': return <path d="M120 184 Q150 216 180 184 Q150 198 120 184Z" fill="#4a1010" stroke={ln} strokeWidth={3} />;
      case 'grin': return <g><path d="M106 180 Q150 236 194 180 Q150 198 106 180Z" fill="#240810" stroke={ln} strokeWidth={3} /><path d="M114 184 Q150 214 186 184" stroke={C.white} strokeWidth={6} fill="none" /></g>;
      case 'confused': return <path d="M132 194 Q150 186 168 196" stroke={ln} strokeWidth={4} fill="none" strokeLinecap="round" />;
      case 'blank': return <path d="M132 192 L168 192" stroke={ln} strokeWidth={4} strokeLinecap="round" />;
      case 'rage': return <g><path d="M116 198 Q150 172 184 198 Q150 190 116 198Z" fill="#240810" stroke={ln} strokeWidth={3} /><path d="M120 195 Q150 180 180 195" stroke="#fff" strokeWidth={5} fill="none" /></g>;
      case 'shock': return <ellipse cx={150} cy={194} rx={12} ry={16} fill="#240810" stroke={ln} strokeWidth={3} />;
      default: return <path d="M130 192 Q150 198 170 190" stroke={ln} strokeWidth={4} fill="none" strokeLinecap="round" />;
    }
  };
  return (
    <g>
      <defs><radialGradient id="nkG"><stop offset="0" stopColor={C.white} stopOpacity={0.9} /><stop offset="1" stopColor={C.white} stopOpacity={0} /></radialGradient></defs>
      {a > 0 && (
        <g opacity={a}>
          <ellipse cx={150} cy={270} rx={175} ry={270} fill={C.red} opacity={0.22} />
          {Array.from({ length: 10 }).map((_, i) => {
            const x = -10 + i * 34;
            const h = 170 + seededRandom(i + 3) * 230 + Math.sin(f * 0.45 + i * 1.7) * 34;
            const sw = Math.sin(f * 0.3 + i) * 20;
            return <path key={i} d={`M${x} 500 Q${x - 34} ${500 - h * 0.55} ${x + 14 + sw} ${500 - h} Q${x + 34} ${500 - h * 0.45} ${x + 64} 500Z`} fill="#0a0910" stroke={C.red} strokeWidth={3} />;
          })}
        </g>
      )}
      <g style={{ filter: sil > 0 ? `brightness(${1 - sil})` : undefined }}>
        <rect x={120} y={340} width={26} height={140} fill={skin} /><rect x={154} y={340} width={26} height={140} fill={skin} />
        <rect x={112} y={478} width={40} height={20} rx={6} fill="#76513A" /><rect x={148} y={478} width={40} height={20} rx={6} fill="#76513A" />
        <path d="M105 300 L195 300 L200 372 L152 372 L150 346 L148 372 L100 372Z" fill={shorts} />
        <path d="M110 210 L190 210 L196 305 L104 305Z" fill={skin} />
        <path d="M108 205 L140 205 L136 305 L104 305Z" fill={vest} /><path d="M192 205 L160 205 L164 305 L196 305Z" fill={vest} />
        {nika && <path d="M108 205 L140 205 M192 205 L160 205" stroke={C.red} strokeWidth={3} />}
        <rect x={102} y={288} width={96} height={20} fill={sash} />
        <g transform={`translate(112 222) rotate(${armL})`}><line x1={0} y1={0} x2={0} y2={105 * stretch} stroke={skin} strokeWidth={26} strokeLinecap="round" /><circle cx={0} cy={108 * stretch} r={15} fill={skin} /></g>
        <g transform={`translate(188 222) rotate(${armR})`}><line x1={0} y1={0} x2={0} y2={105 * stretch} stroke={skin} strokeWidth={26} strokeLinecap="round" /><circle cx={0} cy={108 * stretch} r={15} fill={skin} /></g>
        <rect x={136} y={190} width={28} height={28} fill={skin} />
        <g transform={`translate(${lx} 0)`}>
          <ellipse cx={150} cy={150} rx={62} ry={68} fill={skin} />
          <polygon points="88 140 78 92 106 108 108 66 132 94 150 52 168 94 192 66 194 108 222 92 212 140 150 104" fill={hair} />
          <ellipse cx={128 + look * 3} cy={152} rx={11} ry={14} fill="#38241B" /><ellipse cx={172 + look * 3} cy={152} rx={11} ry={14} fill="#38241B" />
          <circle cx={124 + look * 3} cy={147} r={3.5} fill="#fff" /><circle cx={168 + look * 3} cy={147} r={3.5} fill="#fff" />
          <line x1={bl[0]} y1={bl[1]} x2={bl[2]} y2={bl[3]} stroke={hair} strokeWidth={8} strokeLinecap="round" />
          <line x1={br[0]} y1={br[1]} x2={br[2]} y2={br[3]} stroke={hair} strokeWidth={8} strokeLinecap="round" />
          <path d="M118 170 L136 182" stroke={nika ? C.red : '#8a4a3a'} strokeWidth={3} />
          <path d="M147 158 Q152 168 146 170" stroke={ln} strokeWidth={3} fill="none" />
          {mouth()}
        </g>
      </g>
      {g > 0 && (
        <g transform={`translate(${lx} 0)`} opacity={g}>
          <circle cx={128 + look * 3} cy={152} r={34} fill="url(#nkG)" /><circle cx={172 + look * 3} cy={152} r={34} fill="url(#nkG)" />
          <ellipse cx={128 + look * 3} cy={152} rx={13} ry={nika ? 9 : 13} fill={C.white} /><ellipse cx={172 + look * 3} cy={152} rx={13} ry={nika ? 9 : 13} fill={C.white} />
        </g>
      )}
    </g>
  );
};

const Imu: React.FC<{ reach?: number; glow?: number }> = ({ reach = 0, glow = 1 }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.06) * 4;
  return (
    <g transform={`translate(${sw} 0)`}>
      <defs><radialGradient id="imG"><stop offset="0" stopColor="#D8C7F2" stopOpacity={0.9} /><stop offset="1" stopColor="#D8C7F2" stopOpacity={0} /></radialGradient></defs>
      <path d="M150 70 Q120 120 105 220 L60 500 L240 500 L195 220 Q180 120 150 70Z" fill={C.imu} />
      <path d="M150 120 L120 500 L180 500Z" fill="#150f22" />
      {reach > 0 && <g><path d={`M190 230 L${190 + reach * 230} 262 L${190 + reach * 230} 290 L190 270Z`} fill={C.imu} /><path d={`M${190 + reach * 230} 268 l34 6 l-6 8 l-30 -2z`} fill="#E6DDEA" /></g>}
      <polygon points="118 130 114 30 134 74 150 -14 166 74 186 30 182 130 150 84" fill={C.imu} />
      <ellipse cx={150} cy={118} rx={26} ry={36} fill="#E6DDEA" />
      <ellipse cx={150} cy={96} rx={30} ry={30} fill="#150f22" opacity={0.75} />
      <g opacity={glow}>
        <circle cx={140} cy={116} r={16} fill="url(#imG)" /><circle cx={160} cy={116} r={16} fill="url(#imG)" />
        <ellipse cx={140} cy={116} rx={7} ry={3} fill="#D8C7F2" transform="rotate(14 140 116)" /><ellipse cx={160} cy={116} rx={7} ry={3} fill="#D8C7F2" transform="rotate(-14 160 116)" />
      </g>
    </g>
  );
};

const Sanji: React.FC<{ expr?: 'calm' | 'shock' | 'angry'; armL?: number; armR?: number; kick?: number; look?: number }> = ({ expr = 'calm', armL = 10, armR = -10, kick = 0, look = 0 }) => {
  const suit = '#20242D', skin = '#EBC09D', hair = '#E9C45C';
  return (
    <g>
      <rect x={122} y={310} width={24} height={175} fill={suit} />
      <g transform={`rotate(${kick} 166 310)`}><rect x={156} y={310} width={24} height={175} fill={suit} /><ellipse cx={170} cy={490} rx={22} ry={11} fill="#0b0b0f" /></g>
      <ellipse cx={134} cy={490} rx={22} ry={11} fill="#0b0b0f" />
      <path d="M108 205 L192 205 L188 318 L112 318Z" fill={suit} />
      <path d="M138 205 L162 205 L150 300Z" fill="#F0EDE6" />
      <path d="M146 215 L154 215 L157 262 L150 272 L143 262Z" fill="#D5B34B" />
      <g transform={`translate(112 222) rotate(${armL})`}><line x1={0} y1={0} x2={0} y2={100} stroke={suit} strokeWidth={22} strokeLinecap="round" /><circle cx={0} cy={106} r={11} fill={skin} /></g>
      <g transform={`translate(188 222) rotate(${armR})`}><line x1={0} y1={0} x2={0} y2={100} stroke={suit} strokeWidth={22} strokeLinecap="round" /><circle cx={0} cy={106} r={11} fill={skin} /></g>
      <rect x={140} y={186} width={20} height={26} fill={skin} />
      <g transform={`translate(${look * 5} 0)`}>
        <ellipse cx={150} cy={148} rx={46} ry={60} fill={skin} />
        <path d="M104 140 Q100 82 150 78 Q200 82 196 140 Q170 108 150 112 Q122 108 104 140Z" fill={hair} />
        <path d="M150 92 Q175 100 196 130 L196 192 Q170 182 160 140Z" fill={hair} />
        <ellipse cx={128} cy={150} rx={9} ry={expr === 'shock' ? 12 : 7} fill="#fff" /><circle cx={128 + look * 2} cy={150} r={expr === 'shock' ? 3.5 : 4.5} fill="#1b2a44" />
        <line x1={110} y1={expr === 'angry' ? 130 : 134} x2={142} y2={expr === 'angry' ? 140 : expr === 'shock' ? 122 : 130} stroke="#b8932f" strokeWidth={5} strokeLinecap="round" />
        <circle cx={140} cy={130} r={5} fill="none" stroke="#b8932f" strokeWidth={3} />
        {expr === 'shock' ? <ellipse cx={136} cy={186} rx={8} ry={11} fill="#4a1010" /> : <path d="M122 186 L148 187" stroke="#7a4a3a" strokeWidth={4} strokeLinecap="round" />}
      </g>
    </g>
  );
};

const Zoro: React.FC<{ armL?: number; armR?: number; expr?: 'calm' | 'angry' }> = ({ armL = 18, armR = -18, expr = 'calm' }) => {
  const skin = '#D8A77E', robe = '#315B48', dk = '#29252B';
  return (
    <g>
      <rect x={110} y={320} width={36} height={165} fill={dk} /><rect x={154} y={320} width={36} height={165} fill={dk} />
      <rect x={102} y={474} width={52} height={26} rx={8} fill="#141217" /><rect x={148} y={474} width={52} height={26} rx={8} fill="#141217" />
      <g transform="translate(200 308) rotate(-20)">
        {[0, 1, 2].map((i) => <g key={i}><line x1={-26} y1={i * 8} x2={96} y2={i * 8} stroke="#C9CED6" strokeWidth={4} /><rect x={-46} y={i * 8 - 4} width={20} height={8} fill="#1b1a1f" /></g>)}
      </g>
      <path d="M92 205 L208 205 L218 325 L82 325Z" fill={robe} />
      <path d="M130 205 L170 205 L150 282Z" fill={skin} />
      <rect x={82} y={292} width={136} height={28} fill={dk} />
      <g transform={`translate(92 224) rotate(${armL})`}><line x1={0} y1={0} x2={0} y2={46} stroke={robe} strokeWidth={42} strokeLinecap="round" /><line x1={0} y1={30} x2={0} y2={104} stroke={skin} strokeWidth={32} strokeLinecap="round" /><circle cy={108} r={17} fill={skin} /></g>
      <g transform={`translate(208 224) rotate(${armR})`}><line x1={0} y1={0} x2={0} y2={46} stroke={robe} strokeWidth={42} strokeLinecap="round" /><line x1={0} y1={30} x2={0} y2={104} stroke={skin} strokeWidth={32} strokeLinecap="round" /><circle cy={108} r={17} fill={skin} /></g>
      <rect x={136} y={186} width={28} height={28} fill={skin} />
      <ellipse cx={150} cy={150} rx={52} ry={58} fill={skin} />
      <polygon points="96 140 92 84 112 104 118 62 136 92 150 50 166 92 184 62 188 104 208 84 204 140 150 100" fill="#3E9B62" />
      <line x1={112} y1={146} x2={142} y2={150} stroke="#141217" strokeWidth={6} strokeLinecap="round" /><line x1={188} y1={146} x2={158} y2={150} stroke="#141217" strokeWidth={6} strokeLinecap="round" />
      <line x1={108} y1={expr === 'angry' ? 130 : 136} x2={144} y2={expr === 'angry' ? 142 : 138} stroke="#1f3a28" strokeWidth={7} strokeLinecap="round" />
      <line x1={192} y1={expr === 'angry' ? 130 : 136} x2={156} y2={expr === 'angry' ? 142 : 138} stroke="#1f3a28" strokeWidth={7} strokeLinecap="round" />
      <path d="M120 132 L136 166" stroke="#8a4a3a" strokeWidth={3} />
      <path d="M130 186 L170 186" stroke="#6a3a2a" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

type GP = { skin?: string; hair?: string; cloth?: string; armor?: string; v?: number; armL?: number; armR?: number; expr?: 'grim' | 'shock' | 'roar'; beard?: boolean; weapon?: boolean; wild?: boolean };
/** Giants and Loki share one rig with different palettes */
const GiantFig: React.FC<GP> = ({ skin = '#C99A78', hair = '#6b4a32', cloth = '#2d4a3a', armor = '#71513A', v = 0, armL = 16, armR = -16, expr = 'grim', beard = true, weapon = false, wild = false }) => (
  <g>
    <rect x={104} y={330} width={42} height={150} fill="#3a2a22" /><rect x={154} y={330} width={42} height={150} fill="#3a2a22" />
    <rect x={98} y={468} width={56} height={32} rx={8} fill="#2a1d15" /><rect x={146} y={468} width={56} height={32} rx={8} fill="#2a1d15" />
    <path d="M84 205 L216 205 L226 340 L74 340Z" fill={cloth} />
    <rect x={76} y={316} width={148} height={26} fill="#8A6544" /><rect x={138} y={316} width={24} height={26} fill="#E8C98B" />
    <g transform={`translate(84 226) rotate(${armL})`}><line x1={0} y1={0} x2={0} y2={112} stroke={skin} strokeWidth={38} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={40} stroke={armor} strokeWidth={48} strokeLinecap="round" /><circle cy={120} r={22} fill={skin} /></g>
    <g transform={`translate(216 226) rotate(${armR})`}>
      {weapon && <g><line x1={0} y1={110} x2={0} y2={330} stroke="#5a3d27" strokeWidth={20} strokeLinecap="round" /><circle cy={335} r={32} fill="#4a3320" /></g>}
      <line x1={0} y1={0} x2={0} y2={112} stroke={skin} strokeWidth={38} strokeLinecap="round" /><line x1={0} y1={0} x2={0} y2={40} stroke={armor} strokeWidth={48} strokeLinecap="round" /><circle cy={120} r={22} fill={skin} />
    </g>
    <ellipse cx={84} cy={220} rx={42} ry={26} fill={armor} /><ellipse cx={216} cy={220} rx={42} ry={26} fill={armor} />
    <rect x={132} y={190} width={36} height={30} fill={skin} />
    {(wild || v % 3 === 0) && <path d="M80 150 Q70 40 150 40 Q230 40 220 150 L244 292 Q200 220 190 150 L110 150 Q100 220 56 292Z" fill={hair} />}
    <ellipse cx={150} cy={150} rx={64} ry={72} fill={skin} />
    {(wild || v % 3 === 0) && <path d="M86 120 Q90 55 150 52 Q210 55 214 120 Q180 90 150 100 Q120 90 86 120Z" fill={hair} />}
    {!wild && v % 3 === 1 && <polygon points="88 120 84 70 112 96 130 50 150 92 170 50 188 96 216 70 212 120 150 90" fill={hair} />}
    {!wild && v % 3 === 2 && <rect x={86} y={96} width={128} height={18} fill="#8A233D" />}
    {beard && <path d="M92 170 Q150 280 208 170 Q180 204 150 208 Q120 204 92 170Z" fill={hair} />}
    <ellipse cx={126} cy={152} rx={expr === 'shock' ? 10 : 7} ry={expr === 'shock' ? 12 : 6} fill={expr === 'shock' ? '#fff' : '#1c1418'} /><ellipse cx={174} cy={152} rx={expr === 'shock' ? 10 : 7} ry={expr === 'shock' ? 12 : 6} fill={expr === 'shock' ? '#fff' : '#1c1418'} />
    {expr === 'shock' && <g><circle cx={126} cy={152} r={4} fill="#1c1418" /><circle cx={174} cy={152} r={4} fill="#1c1418" /></g>}
    <line x1={102} y1={expr === 'shock' ? 128 : 132} x2={142} y2={expr === 'shock' ? 124 : 144} stroke="#1c1418" strokeWidth={10} strokeLinecap="round" />
    <line x1={198} y1={expr === 'shock' ? 128 : 132} x2={158} y2={expr === 'shock' ? 124 : 144} stroke="#1c1418" strokeWidth={10} strokeLinecap="round" />
    {expr === 'grim' ? <path d="M128 190 L172 190" stroke="#2a1812" strokeWidth={6} strokeLinecap="round" /> : <ellipse cx={150} cy={192} rx={expr === 'roar' ? 22 : 14} ry={expr === 'roar' ? 18 : 14} fill="#2a0e10" />}
  </g>
);

const Child: React.FC<{ v?: number; look?: number; scared?: boolean }> = ({ v = 0, look = 0, scared = true }) => {
  const cols = ['#E0584C', '#4C9BE0', '#E0B93A', '#59B36B'];
  const hairs = ['#4a2f1f', '#C9A24A', '#2d2d38', '#8a3d2a'];
  return (
    <g>
      <rect x={124} y={430} width={20} height={64} fill="#C79A78" /><rect x={156} y={430} width={20} height={64} fill="#C79A78" />
      <path d="M108 336 L192 336 L198 440 L102 440Z" fill={cols[v % 4]} />
      <line x1={110} y1={350} x2={94} y2={425} stroke="#D8B18E" strokeWidth={18} strokeLinecap="round" /><line x1={190} y1={350} x2={206} y2={425} stroke="#D8B18E" strokeWidth={18} strokeLinecap="round" />
      <g transform={`translate(${look * 5} 0)`}>
        <circle cx={150} cy={285} r={54} fill="#D8B18E" />
        <path d={v % 2 ? 'M96 280 Q98 220 150 222 Q202 220 204 280 Q176 250 150 256 Q124 250 96 280Z' : 'M96 282 Q92 214 150 220 Q208 214 204 282 L196 300 Q196 248 150 248 Q104 248 104 300Z'} fill={hairs[v % 4]} />
        <ellipse cx={130} cy={288} rx={12} ry={scared ? 16 : 12} fill="#fff" /><ellipse cx={170} cy={288} rx={12} ry={scared ? 16 : 12} fill="#fff" />
        <circle cx={130 + look * 3} cy={290} r={6} fill="#2a1a14" /><circle cx={170 + look * 3} cy={290} r={6} fill="#2a1a14" />
        <line x1={116} y1={scared ? 262 : 268} x2={142} y2={scared ? 268 : 266} stroke="#2a1a14" strokeWidth={4} strokeLinecap="round" /><line x1={184} y1={scared ? 262 : 268} x2={158} y2={scared ? 268 : 266} stroke="#2a1a14" strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={150} cy={316} rx={scared ? 9 : 12} ry={scared ? 11 : 6} fill="#5a1a1a" />
      </g>
    </g>
  );
};

const GoW: React.FC<{ raise?: number }> = ({ raise = 0 }) => {
  const f = useCurrentFrame();
  const w = Math.sin(f * 0.15) * 14;
  const ang = ip(raise, [0, 1], [-14, -158]);
  return (
    <g>
      <path d={`M92 215 Q${40 + w} 360 ${30 + w * 2} 490 L${270 + w * 2} 490 Q${260 + w} 360 208 215Z`} fill="#742E36" />
      <rect x={104} y={330} width={42} height={150} fill="#7a5a2c" /><rect x={154} y={330} width={42} height={150} fill="#7a5a2c" />
      <rect x={98} y={468} width={56} height={32} rx={8} fill="#251E26" /><rect x={146} y={468} width={56} height={32} rx={8} fill="#251E26" />
      <path d="M84 205 L216 205 L224 340 L76 340Z" fill="#A8793D" />
      <path d="M100 230 L200 230 M100 262 L200 262 M100 294 L200 294" stroke="#E8C98B" strokeWidth={5} />
      <rect x={76} y={316} width={148} height={26} fill="#251E26" />
      <g transform="translate(86 226) rotate(16)"><line x1={0} y1={0} x2={0} y2={112} stroke="#A8793D" strokeWidth={36} strokeLinecap="round" /><circle cy={120} r={20} fill="#D8B18E" /></g>
      <g transform={`translate(214 226) rotate(${ang})`}>
        <line x1={0} y1={100} x2={0} y2={340} stroke="#5a3d1f" strokeWidth={14} strokeLinecap="round" />
        <rect x={-50} y={322} width={100} height={72} fill="#A8793D" stroke="#E8C98B" strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={112} stroke="#A8793D" strokeWidth={36} strokeLinecap="round" /><circle cy={118} r={20} fill="#D8B18E" />
      </g>
      <ellipse cx={84} cy={218} rx={44} ry={28} fill="#E8C98B" /><ellipse cx={216} cy={218} rx={44} ry={28} fill="#E8C98B" />
      <rect x={134} y={190} width={32} height={30} fill="#D8B18E" />
      <path d="M96 150 Q90 40 150 36 Q210 40 204 150 Q204 190 150 196 Q96 190 96 150Z" fill="#A8793D" stroke="#E8C98B" strokeWidth={4} />
      <rect x={126} y={140} width={48} height={46} fill="#251E26" />
      <ellipse cx={138} cy={158} rx={6} ry={3} fill="#E8C98B" /><ellipse cx={162} cy={158} rx={6} ry={3} fill="#E8C98B" />
      <path d="M96 100 Q50 70 40 20 Q80 50 108 70Z" fill="#E8C98B" /><path d="M204 100 Q250 70 260 20 Q220 50 192 70Z" fill="#E8C98B" />
      <path d="M150 36 Q170 -20 210 -10 Q180 20 160 50Z" fill="#742E36" />
    </g>
  );
};

/** Nidhogg: 1000x900 viewBox. wings 0..1 spread, head 0..1 emerges from above */
const Nidhogg: React.FC<{ wings?: number; head?: number; glow?: number }> = ({ wings = 1, head = 1, glow = 1 }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f * 0.12) * 20 * wings;
  const hy = 280 + (1 - head) * -420;
  const wing = (sg: number) => {
    const X = (x: number) => (sg < 0 ? x : 1000 - x);
    const t = wings;
    return <path d={`M${X(470)} 520 L${X(60)} ${520 - t * 400 + flap} L${X(150)} ${540 - t * 250} L${X(230)} ${580 - t * 220} L${X(320)} ${600 - t * 150} L${X(470)} 620Z`} fill="#252735" stroke="#3a3d52" strokeWidth={5} />;
  };
  return (
    <g>
      <defs><radialGradient id="ndG"><stop offset="0" stopColor="#F0A44A" stopOpacity={0.95} /><stop offset="1" stopColor="#F0A44A" stopOpacity={0} /></radialGradient></defs>
      {wing(-1)}{wing(1)}
      <ellipse cx={500} cy={650} rx={130} ry={95} fill="#252735" />
      <path d={`M500 650 C640 560 380 400 520 ${hy + 40}`} stroke="#252735" strokeWidth={96} strokeLinecap="round" fill="none" />
      <path d={`M500 650 C640 560 380 400 520 ${hy + 40}`} stroke="#3b3e55" strokeWidth={70} strokeLinecap="round" fill="none" strokeDasharray="6 18" />
      <g transform={`translate(520 ${hy})`}>
        <path d="M-30 -30 Q-90 -120 -160 -100 Q-100 -70 -50 -10Z" fill="#3b3e55" /><path d="M30 -30 Q90 -120 160 -100 Q100 -70 50 -10Z" fill="#3b3e55" />
        <ellipse cx={0} cy={0} rx={78} ry={48} fill="#252735" />
        <polygon points="-60 20 0 90 60 20" fill="#1c1d29" />
        <g opacity={glow}><circle cx={-30} cy={-8} r={34} fill="url(#ndG)" /><circle cx={30} cy={-8} r={34} fill="url(#ndG)" /><ellipse cx={-30} cy={-8} rx={14} ry={7} fill="#F0A44A" transform="rotate(16 -30 -8)" /><ellipse cx={30} cy={-8} rx={14} ry={7} fill="#F0A44A" transform="rotate(-16 30 -8)" /></g>
      </g>
    </g>
  );
};

const HouseG: React.FC = () => (
  <g>
    <rect x={-90} y={250} width={480} height={250} fill="#79563A" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-90 + i * 96} y={250} width={14} height={250} fill="#4d3626" />)}
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-90} y1={300 + i * 55} x2={390} y2={300 + i * 55} stroke="#5a3f2a" strokeWidth={4} />)}
    <polygon points="-130 262 150 80 430 262" fill="#3A3030" /><polygon points="-130 262 150 80 150 120 -80 262" fill="#2e2626" />
    <rect x={110} y={380} width={80} height={120} fill="#2a1d15" /><rect x={0} y={330} width={50} height={50} fill="#E8B83E" opacity={0.7} /><rect x={250} y={330} width={50} height={50} fill="#E8B83E" opacity={0.7} />
    <rect x={-100} y={236} width={500} height={16} fill="#B68A59" />
  </g>
);

// =============================================================================
// FACE CLOSE-UP (1080x1920) used for Scenes 1, 20, 21
// =============================================================================
const FaceCU: React.FC<{ nikaMix?: number; glow?: number; sin?: number; shift?: number; shadow?: number; lit?: number }> = ({ nikaMix = 0, glow = 0, sin = 0, shift = 0, shadow = 0.75, lit = 0.5 }) => {
  const skin = '#DDA77D';
  const lid = (cx: number, dir: number) => <rect x={cx - 125} y={750} width={250} height={40 + sin * 85} fill={skin} transform={`rotate(${dir * sin * 16} ${cx} 880)`} />;
  const d = 110 + sin * 140, lift = sin * 40;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <clipPath id="fcClip"><ellipse cx={540} cy={900} rx={420} ry={520} /></clipPath>
        <radialGradient id="fcGlow"><stop offset="0" stopColor={C.white} stopOpacity={0.9} /><stop offset="1" stopColor={C.white} stopOpacity={0} /></radialGradient>
        <linearGradient id="fcLit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.white} stopOpacity={0.7} /><stop offset="1" stopColor={C.white} stopOpacity={0} /></linearGradient>
        <linearGradient id="fcSh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.shadow} stopOpacity={0} /><stop offset="0.35" stopColor={C.shadow} stopOpacity={0.9} /><stop offset="1" stopColor={C.shadow} stopOpacity={1} /></linearGradient>
      </defs>
      <g clipPath="url(#fcClip)">
        <rect x={100} y={360} width={880} height={1100} fill={skin} />
        <path d="M500 900 Q470 1020 520 1060 Q560 1070 600 1050" stroke="#a8754f" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M290 1000 L400 1050" stroke="#8a4a3a" strokeWidth={9} strokeLinecap="round" />
        <path d={`M${290 - sin * 30} ${1150 - lift} Q540 ${1150 + d * 1.8} ${790 + sin * 30} ${1150 - lift} Q540 ${1150 + d * 0.45} ${290 - sin * 30} ${1150 - lift}Z`} fill="#2a0a10" />
        <path d={`M${305 - sin * 30} ${1160 - lift} Q540 ${1150 + d * 0.45 + 12} ${775 + sin * 30} ${1160 - lift}`} stroke="#f4efe6" strokeWidth={22} fill="none" strokeLinecap="round" />
        {[365, 715].map((cx, i) => (
          <g key={i}>
            <ellipse cx={cx} cy={880} rx={105} ry={115} fill="#f4efe6" />
            <ellipse cx={cx + shift * 34} cy={885} rx={62} ry={78} fill="#38241B" />
            <circle cx={cx + shift * 34 - 18} cy={850} r={14} fill="#fff" />
          </g>
        ))}
        {lid(365, 1)}{lid(715, -1)}
        <ellipse cx={540} cy={900} rx={420} ry={520} fill={C.black} opacity={nikaMix * 0.88} />
        <rect x={0} y={0} width={540} height={1920} fill="url(#fcLit)" opacity={lit} />
        <rect x={420} y={0} width={660} height={1920} fill="url(#fcSh)" opacity={shadow} />
      </g>
      <ellipse cx={540} cy={900} rx={420} ry={520} fill="none" stroke={C.red} strokeWidth={14} opacity={nikaMix} />
      <polygon points="110 800 60 430 250 560 270 280 420 480 540 230 660 480 810 280 830 560 1020 430 970 800 540 640" fill="#17151A" />
      <path d={`M170 ${745 - 12 * (1 - sin)} L470 ${770 + 75 * sin}`} stroke="#17151A" strokeWidth={44} strokeLinecap="round" />
      <path d={`M910 ${745 - 12 * (1 - sin)} L610 ${770 + 75 * sin}`} stroke="#17151A" strokeWidth={44} strokeLinecap="round" />
      {glow > 0 && [365, 715].map((cx, i) => (
        <g key={i} opacity={glow}>
          <circle cx={cx} cy={880} r={240} fill="url(#fcGlow)" opacity={0.8} />
          <ellipse cx={cx} cy={880} rx={104} ry={Math.max(10, 90 - sin * 40)} fill={C.white} transform={`rotate(${i ? -sin * 12 : sin * 12} ${cx} 880)`} />
        </g>
      ))}
    </svg>
  );
};

// =============================================================================
// SCENES (local frames; each is wrapped by <Sequence> in the main composition)
// =============================================================================

// Scene 1 (0-60): extreme close-up hook. 0.7s eye move, 1.3s Nika shadow, 1.7s shake + bass hit
const S1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [0, 60], [1, 1.55], Easing.in(Easing.quad)), ox: 34, oy: 50 })} shk={[[51, 60, 22]]}>
        <Village dark={0.85} />
        <NikaShadow p={ip(f, [39, 60], [0, 1], eo)} />
        <div style={{ position: 'absolute', inset: 0, transform: FACE_T }}>
          <FaceCU nikaMix={ip(f, [30, 55], [0, 0.55])} glow={ip(f, [36, 50], [0, 0.8])} sin={ip(f, [18, 40], [0, 1])} shift={ip(f, [18, 24], [0, 1])} shadow={0.8} />
        </div>
        <Sparks n={22} color={C.white} size={5} op={0.6} />
      </Cam>
      <SpeedLines color="#fff" op={ip(f, [48, 60], [0, 0.55])} />
      <Overlay color="#fff" a={f >= 51 && f < 55 ? 0.35 : 0} />
      <Title text={"LUFFY:\nELBAF'S\nFINAL\nVILLAIN?"} at={3} size={96} y={160} />
    </AbsoluteFill>
  );
};

// Scene 2 (60-135): Imu vs Luffy's expanding shadow, lateral pan then punch-in
const S2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ x: ip(f, [0, 22, 48], [210, 210, -210], eio), z: ip(f, [48, 75], [1, 1.4], eo), ox: 70, oy: 55 })} shk={[[56, 72, 16]]}>
        <Village dark={0.45} storm={0.4} />
        <Fig x={780} y={1400} s={ip(f, [18, 58], [1.2, 5.2], Easing.in(Easing.cubic))} filter="brightness(0)" o={ip(f, [16, 30], [0, 0.9])}><Luffy nika sil={1} glow={0} /></Fig>
        <Fig x={190} y={1230} s={1} filter="drop-shadow(0 0 14px #A58BD8)"><Imu /></Fig>
        <Fig x={780} y={1400} s={1.2}><Luffy expr={f < 40 ? 'smile' : 'determined'} /></Fig>
      </Cam>
      <SpeedLines color={C.white} op={ip(f, [22, 34, 48], [0, 0.6, 0])} />
      <Overlay color="#000" a={ip(f, [66, 75], [0, 0.95])} />
    </AbsoluteFill>
  );
};

// Scene 3 (135-255): theory board. 0-1s paper flip, 1-2.5s white silhouette, 2.5-4s black overtakes
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const flip = ip(f, [0, 30], [90, 0], Easing.out(Easing.back(1.5)));
  const wp = ip(f, [30, 45], [0, 1]);
  const bp = ip(f, [75, 120], [0, 1], Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.sec}, ${C.shadow})` }}>
      <Cam c={() => ({ z: ip(f, [0, 120], [1, 1.3]), x: ip(f, [0, 120], [0, -140]), oy: 60 })}>
        <Layer>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <text key={i} x={80 + seededRandom(i + 1) * 900} y={300 + seededRandom(i + 9) * 1200 - ((f * (0.5 + i * 0.1)) % 80)} fontSize={130 + seededRandom(i) * 90} fill={C.bolt} opacity={0.1 + 0.05 * Math.sin(f * 0.1 + i)} fontFamily={DISPLAY}>?</text>
          ))}
        </Layer>
        <div style={{ position: 'absolute', left: '50%', top: '40%', width: 560, height: 760, transform: `perspective(1200px) translate(-50%,-50%) rotateY(${flip}deg) rotate(-3deg)`, background: '#E9E2CF', border: '6px solid #3b2e22', boxShadow: '0 0 80px rgba(255,246,216,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 400, height: 10, background: '#3b2e22', opacity: 0.25, margin: '10px 0' }} />)}
          <p style={{ margin: 0, fontFamily: DISPLAY, fontWeight: 900, fontSize: 210, color: '#1b1620', textShadow: `6px 6px 0 ${C.red}` }}>1199</p>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 400, height: 10, background: '#3b2e22', opacity: 0.25, margin: '10px 0' }} />)}
        </div>
        <Fig x={250} y={1300} s={1.0} o={wp} filter="brightness(0) invert(1) drop-shadow(0 0 24px #FFF6D8)"><Luffy armL={70} armR={-70} /></Fig>
        <Fig x={830} y={1300} s={1 + bp * 6} o={ip(f, [75, 90], [0, 1])} flip filter="brightness(0) drop-shadow(0 0 20px #8A233D)"><Luffy nika sil={1} glow={0} armL={50} armR={-50} /></Fig>
        <Sparks n={20} color={C.white} size={4} op={0.5} />
      </Cam>
      <Title text={"CHAPTER 1199\nTHEORY"} at={0} out={100} size={84} y={160} />
      <Overlay color="#05040a" a={ip(f, [105, 120], [0, 1])} />
    </AbsoluteFill>
  );
};

// Scene 4 (255-345): Nika's will takes over. 0-1s white flicker, 1-2s black crawls up arms, 2-3s eyes glow + punch-in
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const flick = f < 30 ? 0.5 + 0.5 * Math.sin(f * 1.9) : ip(f, [30, 60], [0.7, 0]);
  const arm = ip(f, [30, 62], [0, 1]);
  const head = ip(f, [60, 82], [0, 1]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [58, 90], [1, 1.9], eo), ox: 50, oy: 38 })} shk={[[84, 90, 10]]}>
        <Village dark={0.7} storm={0.5} />
        <Layer><circle cx={540} cy={900} r={420} fill={C.white} opacity={flick * 0.3} /><circle cx={540} cy={900} r={260} fill={C.white} opacity={flick * 0.3} /></Layer>
        <Fig x={540} y={1450} s={2} armL={f < 30 ? 14 : ip(f, [30, 50], [14, 4])} armR={f < 30 ? -14 : ip(f, [30, 50], [-14, -4])}>
          <Luffy expr={f < 62 ? 'confused' : 'grin'} glow={ip(f, [60, 85], [0, 1])} aura={ip(f, [50, 90], [0, 0.9])} armL={f < 30 ? 14 : ip(f, [30, 50], [14, 4])} armR={f < 30 ? -14 : ip(f, [30, 50], [-14, -4])} />
        </Fig>
        <Trail p={arm} x0={414} y0={1098} x1={464} y1={894} />
        <Trail p={arm} x0={666} y0={1098} x1={616} y1={894} />
        <Trail p={head} x0={464} y0={894} x1={520} y1={760} n={8} r={40} />
        <Trail p={head} x0={616} y0={894} x1={560} y1={760} n={8} r={40} />
        <Sparks n={28} color={C.white} size={5} op={ip(f, [0, 40], [0.8, 0.1])} />
        <Bolt seed={3} x={540} chance={f > 60 ? 0.5 : 0} />
      </Cam>
      <Overlay color="#0a0910" a={ip(f, [84, 90], [0, 1])} />
    </AbsoluteFill>
  );
};

// Scene 5 (345-465): Black Nika revealed. 0-1s silhouette, 1-2s eyes, 2-3s body, 3-4s aura explodes
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const wp = ip(f, [88, 112], [0, 1], eo);
  const wingPts = (sg: number) => {
    const x0 = 540, y0 = 1000;
    const pts: string[] = [`${x0},${y0 - 100}`];
    for (let k = 0; k < 6; k++) {
      pts.push(`${x0 - sg * (240 + k * 120) * wp},${y0 - (520 - k * 70) * wp + Math.sin(f * 0.2 + k) * 14}`);
      pts.push(`${x0 - sg * (120 + k * 100) * wp},${y0 - (260 - k * 20) * wp}`);
    }
    pts.push(`${x0},${y0 + 300}`);
    return pts.join(' ');
  };
  return (
    <AbsoluteFill style={{ background: C.shadow }}>
      <Cam c={() => ({ z: ip(f, [0, 105, 120], [1, 1.25, 0.8], eio), r: ip(f, [0, 120], [-5, 5]), ox: 50, oy: 80 })} shk={[[88, 100, 14]]}>
        <Village dark={0.88} red={ip(f, [88, 110], [0, 1])} />
        <Layer>
          <polygon points={wingPts(1)} fill="#0a0910" stroke={C.red} strokeWidth={6} opacity={wp} />
          <polygon points={wingPts(-1)} fill="#0a0910" stroke={C.red} strokeWidth={6} opacity={wp} />
        </Layer>
        <Fig x={540} y={1560} s={2.6}><Luffy nika sil={ip(f, [60, 90], [1, 0])} glow={ip(f, [30, 50], [0, 1])} expr="grin" armL={30} armR={-30} /></Fig>
        <Smoke x={540} y={1560} w={700} n={16} rise={800} r={110} op={0.7} />
        <Bolt seed={5} x={540} chance={f > 88 ? 0.6 : 0} />
        <Sparks n={30} color={C.red} size={6} op={wp} />
      </Cam>
      <SpeedLines color={C.red} op={ip(f, [88, 100, 120], [0, 0.7, 0.2])} />
      <Title text={"BLACK\nNIKA"} at={66} size={150} y={170} shadow={`0 0 36px ${C.red}, 6px 6px 0 ${C.red}, 11px 11px 0 #000`} />
    </AbsoluteFill>
  );
};

// Scene 6 (465-585): Imu stays still, Black Nika turns away toward the giants
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const look = f < 45 ? 1 : ip(f, [45, 72], [1, -1], eio);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ x: ip(f, [75, 120], [0, 380], eio), z: ip(f, [0, 75, 120], [1, 1.05, 1.2]), ox: 40, oy: 60 })}>
        <Village dark={0.55} storm={0.5} off={0} />
        {[-60, 170].map((x, i) => <Fig key={i} x={x} y={1200} s={1.8} filter="brightness(.4)" o={0.9}><GiantFig v={i + 1} /></Fig>)}
        <Fig x={860} y={1080} s={0.55} filter="drop-shadow(0 0 10px #A58BD8)"><Imu /></Fig>
        <Fig x={520} y={1520} s={1.6} o={1}><Luffy nika look={look} expr={f < 45 ? 'blank' : 'grin'} /></Fig>
        <Smoke x={520} y={1520} w={300} n={8} rise={500} r={70} op={0.5} />
      </Cam>
      <Overlay color="#000" a={f > 44 && f < 52 ? 0.25 : 0} />
    </AbsoluteFill>
  );
};

// Scene 7 (585-705): attack on the giants. 1-2s lunge, 2-3s impact, 3-4s debris + shake
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const lunge = ip(f, [30, 60], [0, 1], Easing.in(Easing.cubic));
  const hit = ip(f, [60, 90], [0, 1], eo);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [30, 60], [1, 1.25], eo), ox: 70, oy: 70 })} shk={[[60, 120, 14]]}>
        <Village dark={0.5} storm={0.8} ruins red={ip(f, [60, 80], [0, 0.8])} />
        <Fig x={540} y={1250} s={1.8}><GiantFig v={2} expr={f > 60 ? 'shock' : 'grim'} /></Fig>
        <Fig x={250} y={1450} s={2.4}><GiantFig v={0} armL={ip(f, [55, 75], [16, 160])} expr={f > 60 ? 'shock' : 'grim'} /></Fig>
        <Fig x={830 + hit * 120} y={1500} s={2.7} rot={hit * 14}><GiantFig v={1} armL={ip(f, [60, 80], [16, 100])} expr={f > 60 ? 'roar' : 'grim'} /></Fig>
        <Fig x={520 + lunge * 240} y={1620 - lunge * 120} s={0.9 + lunge * 0.2} o={f < 66 ? 1 : ip(f, [66, 80], [1, 0.0])}><Luffy nika expr="rage" armR={-85} armL={60} /></Fig>
        <Burst x={800} y={1150} at={60} r={500} />
        <Debris x={800} y={1150} at={60} n={22} speed={20} />
        <Debris x={500} y={1500} at={90} n={26} speed={30} size={70} spread={3.5} />
        <Smoke x={800} y={1500} w={500} n={14} color="#7a6a58" rise={500} r={100} op={f > 60 ? 0.6 : 0} />
      </Cam>
      <SpeedLines color="#fff" op={ip(f, [30, 45, 60], [0, 0.5, 0])} cx={700} cy={1200} />
      <div style={{ position: 'absolute', left: ip(f, [100, 120], [-1300, 1300]), top: 0, width: 1000, height: 1920, background: '#3a2a1d', transform: 'skewX(-12deg)' }} />
    </AbsoluteFill>
  );
};

// Scene 8 (705-810): the house becomes a weapon. 0-1s scale, 1-2s grab+lift, 2-3.5s thrown right
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const fly = ip(f, [70, 105], [0, 1], Easing.in(Easing.cubic));
  const lift = ip(f, [40, 70], [0, 260], eo);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [0, 60], [1.15, 1.05]), x: ip(f, [70, 105], [0, -360], eio), ox: 40, oy: 85 })} shk={[[40, 105, 8]]}>
        <Village dark={0.5} storm={0.7} ruins red={0.3} />
        <Fig x={960} y={1010} s={0.3}><Sanji /></Fig>
        <Fig x={760 + fly * 700} y={1500 - lift - fly * 300} s={1.5 + fly * 0.7} rot={-fly * 18}><HouseG /></Fig>
        <Fig x={300} y={1500} s={1.7} rot={f < 28 ? 0 : f < 48 ? ip(f, [28, 48], [0, 18]) : ip(f, [48, 80], [18, -8])}>
          <Luffy nika expr="grin" armR={f < 30 ? -20 : f < 55 ? -95 : -140} armL={f < 30 ? 20 : f < 55 ? -80 : -130} stretch={ip(f, [30, 50], [1, 2.2])} />
        </Fig>
        <Smoke x={760} y={1500} w={500} n={14} color="#7a6a58" rise={400} r={90} op={f > 42 ? 0.6 : 0} />
        <Debris x={760} y={1450} at={42} n={18} speed={14} dir={-Math.PI / 2} />
        <Debris x={1000} y={1000} at={72} n={16} speed={18} dir={Math.PI} />
      </Cam>
      <SpeedLines color="#fff" op={ip(f, [70, 85, 105], [0, 0.6, 0.2])} cx={900} cy={1000} />
    </AbsoluteFill>
  );
};

// Scene 9 (810-870): Sanji in danger. Freeze the house just before impact
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const hp = ip(f, [0, 50], [0, 1], Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [36, 60], [1, 1.8], eo), ox: 30, oy: 49 })} shk={[[16, 60, 5]]}>
        <Village dark={0.5} storm={0.7} red={0.3} />
        <Fig x={680 - hp * 60} y={900 + hp * 350} s={0.25 + hp * 2.15} rot={-10}><HouseG /></Fig>
        <Fig x={330} y={1600} s={1.9} flip={false}>
          <Sanji expr={f < 15 ? 'calm' : 'shock'} look={f < 15 ? 0 : 1} armL={f < 30 ? 10 : ip(f, [30, 45], [10, 120])} armR={f < 30 ? -10 : ip(f, [30, 45], [-10, -110])} />
        </Fig>
      </Cam>
      <SpeedLines color="#fff" op={ip(f, [30, 40, 60], [0, 0.6, 0.4])} cx={640} cy={1000} />
      <Overlay color="#000" a={ip(f, [54, 60], [0, 1])} />
    </AbsoluteFill>
  );
};

// Scene 10 (870-990): Imu watches the chaos, then turns toward the children
const S10: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ x: ip(f, [0, 30, 75], [220, 220, -130], eio), z: ip(f, [75, 120], [1, 1.35]), ox: 60, oy: 60 })}>
        <Village dark={0.7} storm={0.8} ruins red={0.7} />
        <Fig x={150} y={1050} s={0.4}><Luffy nika /></Fig>
        <Smoke x={160} y={1100} w={300} n={14} rise={700} r={90} op={0.6} />
        <Burst x={120} y={1000} at={20} r={200} color={C.red} dur={20} />
        <Debris x={150} y={1000} at={0} n={10} speed={8} size={20} />
        <Fig x={930} y={1050} s={0.5}><Child v={0} /></Fig><Fig x={990} y={1060} s={0.5}><Child v={1} /></Fig><Fig x={870} y={1060} s={0.5}><Child v={2} /></Fig>
        <rect />
        <div style={{ position: 'absolute', left: 520, top: 1000, width: 260, height: 600, background: '#17121f' }} />
        <Fig x={650} y={1600} s={1.3} o={ip(f, [30, 60], [0, 1])} flip={f > 60} filter="drop-shadow(0 0 12px #A58BD8)"><Imu /></Fig>
      </Cam>
      <Overlay color="#05040a" a={ip(f, [100, 120], [0, 0.9])} />
    </AbsoluteFill>
  );
};

// Scene 11 (990-1080): the threat to the children (kidnapping is never shown)
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const sx = ip(f, [30, 60], [1000, 520]);
  const hx = ip(f, [60, 90], [1220, 990]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [0, 90], [1, 1.12]), ox: 40, oy: 70 })}>
        <Village dark={0.7} storm={0.7} />
        <Layer>
          <polygon points={`1300,1360 1300,1640 ${sx},1580 ${sx},1440`} fill="#05040a" opacity={0.85} />
        </Layer>
        {[0, 1, 2, 3].map((i) => (
          <Fig key={i} x={240 + i * 160} y={1500 + (i % 2) * 30} s={1.25} flip={i === 3 && f > 60} o={ip(f, [i * 4, i * 4 + 10], [0, 1])}>
            <Child v={i} look={i === 3 && f > 60 ? 1 : 0} scared={f > 55} />
          </Fig>
        ))}
        <Layer>
          <path d={`M1300 1250 L${hx} 1262 L${hx} 1290 L1300 1310Z`} fill={C.imu} />
          <path d={`M${hx} 1264 l-34 6 l6 8 l30 -2z`} fill="#E6DDEA" />
        </Layer>
      </Cam>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 100% 50%, rgba(0,0,0,1) ${ip(f, [75, 90], [0, 160])}%, rgba(0,0,0,0) ${ip(f, [75, 90], [0, 190])}%)` }} />
    </AbsoluteFill>
  );
};

// Scene 12 (1080-1200): the ancient mural. 1.5-2.5s white Nika, 2.5-4s toward the hidden dark section
const S12: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#0b0a14' }}>
      <Cam c={() => ({ x: ip(f, [0, 45, 75, 120], [0, 0, 150, -300], eio), z: ip(f, [0, 120], [1, 1.35]), ox: 50, oy: 45 })}>
        <FirstWorld dim={0.3} />
        <Layer>
          <defs><radialGradient id="mrG"><stop offset="0" stopColor="#E8C98B" stopOpacity={0.8} /><stop offset="1" stopColor="#E8C98B" stopOpacity={0} /></radialGradient></defs>
          <rect x={60} y={300} width={960} height={950} rx={20} fill="#494653" stroke="#2f2c38" strokeWidth={14} opacity={ip(f, [0, 30], [0, 1])} />
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={90} y1={340 + i * 150} x2={990} y2={340 + i * 150} stroke="#3a3744" strokeWidth={6} />)}
          <circle cx={400} cy={850} r={ip(f, [45, 75], [100, 380])} fill="url(#mrG)" />
        </Layer>
        <Fig x={400} y={1130} s={1.35} filter="brightness(0) invert(1) drop-shadow(0 0 20px #FFF6D8)" o={ip(f, [30, 55], [0, 1])}><Luffy armL={70} armR={-70} /></Fig>
        <Fig x={880} y={1130} s={1.25} filter="brightness(0)" o={0.9} flip><Luffy nika sil={1} glow={0} armL={40} armR={-40} /></Fig>
        <div style={{ position: 'absolute', left: 700, top: 320, width: 330, height: 930, background: 'linear-gradient(to right, rgba(5,4,10,0.4), rgba(5,4,10,1))', opacity: ip(f, [75, 120], [0.95, 0.6]) }} />
        {[200, 540, 880].map((x, i) => <Fig key={i} x={x} y={1790} s={1.6} filter="brightness(.5)"><GiantFig v={i} armL={10} armR={-10} /></Fig>)}
        <Sparks n={18} color="#E8C98B" size={4} op={0.5} />
      </Cam>
      <Overlay color={C.white} a={ip(f, [105, 120], [0, 1])} />
    </AbsoluteFill>
  );
};

// Scene 13 (1200-1275): White Nika of the Second World
const S13: React.FC = () => {
  const f = useCurrentFrame();
  const ap = ip(f, [30, 60], [0.4, 1], eo);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#2b2540,#6b5a4e)' }}>
      <Cam c={() => ({ z: ip(f, [50, 75], [1, 1.25], eo), oy: 45 })}>
        <Layer>
          <defs><radialGradient id="wnG"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.45" stopColor="#FFF6D8" stopOpacity={0.8} /><stop offset="1" stopColor="#E8C98B" stopOpacity={0} /></radialGradient></defs>
          <circle cx={540} cy={820} r={560 * ap} fill="url(#wnG)" opacity={ip(f, [0, 20], [0, 1])} />
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(a) * 280} y1={820 + Math.sin(a) * 280} x2={540 + Math.cos(a) * (480 + 160 * ap)} y2={820 + Math.sin(a) * (480 + 160 * ap)} stroke="#FFF6D8" strokeWidth={6} opacity={0.5 * ap} />;
          })}
        </Layer>
        <Fig x={540} y={1250} s={1.7} o={ip(f, [0, 18], [0, 1])} filter="brightness(0) invert(1) drop-shadow(0 0 30px #FFF6D8)"><Luffy armL={80} armR={-80} /></Fig>
        {[120, 330, 760, 960].map((x, i) => <Fig key={i} x={x} y={1750} s={1.4} filter="brightness(.55)" flip={x > 540}><GiantFig v={i} armL={150} armR={-150} /></Fig>)}
        <Sparks n={40} color="#E8C98B" size={6} speed={1.4} />
      </Cam>
      <Title text="SECOND WORLD" at={20} size={84} y={170} color="#F6E7B8" shadow="0 0 30px #E8C98B, 3px 3px 0 #5a4630" spacing={6} />
      <Overlay color="#000" a={ip(f, [68, 75], [0, 1])} />
    </AbsoluteFill>
  );
};

// Titan helper: giant Black Nika silhouette used in the First World
const TitanNika: React.FC<{ x?: number; y?: number; s?: number; sil?: number }> = ({ x = 540, y = 1500, s = 3, sil = 1 }) => (
  <Fig x={x} y={y} s={s}><Luffy nika sil={sil} glow={0} armL={30} armR={-30} /></Fig>
);

// Scene 14 (1275-1410): darkness, white eyes, head, torso, pull-back
const S14: React.FC = () => {
  const f = useCurrentFrame();
  const revealY = ip(f, [20, 50, 75, 105, 135], [320, 680, 950, 1350, 2000]);
  const eyeO = ip(f, [8, 24], [0, 1]);
  return (
    <AbsoluteFill style={{ background: '#05040a' }}>
      <Cam c={() => ({ z: ip(f, [0, 100, 135], [2.3, 2.0, 0.9], eio), ox: 50, oy: 30 })}>
        <FirstWorld />
        <TitanNika />
        <Layer><ellipse cx={540} cy={1660} rx={ip(f, [60, 135], [100, 900])} ry={ip(f, [60, 135], [30, 200])} fill={C.red} opacity={0.35} /></Layer>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: `linear-gradient(to bottom, rgba(5,4,10,0) ${revealY}px, #05040a ${revealY + 160}px)` }} />
        <div style={{ position: 'absolute', inset: 0, background: '#05040a', opacity: ip(f, [0, 12, 40], [1, 1, 0]) }} />
        <Layer>
          <g opacity={eyeO}>
            <circle cx={474} cy={456} r={70} fill={C.white} opacity={0.25} /><circle cx={606} cy={456} r={70} fill={C.white} opacity={0.25} />
            <ellipse cx={474} cy={456} rx={26} ry={11} fill={C.white} transform="rotate(12 474 456)" /><ellipse cx={606} cy={456} rx={26} ry={11} fill={C.white} transform="rotate(-12 606 456)" />
          </g>
        </Layer>
      </Cam>
      <Overlay color={C.red} a={f > 126 ? ip(f, [126, 135], [0, 0.6]) : 0} />
    </AbsoluteFill>
  );
};

// Scene 15 (1410-1515): God of Destruction, low angle, ground cracks, energy rings
const S15: React.FC = () => {
  const f = useCurrentFrame();
  const cp = ip(f, [30, 60], [0, 1], eo);
  return (
    <AbsoluteFill style={{ background: '#05040a' }}>
      <Cam c={() => ({ z: ip(f, [0, 90, 105], [1, 1.2, 0.7], eio), ox: 50, oy: 80 })} shk={[[30, 70, 12]]}>
        <FirstWorld battle />
        <Layer>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2 + 0.3;
            const L = 600 + seededRandom(i + 2) * 400;
            return <path key={i} d={`M540 1650 L${540 + Math.cos(a) * L * 0.5} ${1650 + Math.sin(a) * L * 0.12} L${540 + Math.cos(a) * L} ${1650 + Math.sin(a) * L * 0.25 + 30}`} stroke={C.red} strokeWidth={9} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cp} />;
          })}
          {[0, 1, 2].map((k) => {
            const r = ((ip(f, [20, 105], [0, 1500]) + k * 400) % 1500) + 20;
            return <ellipse key={k} cx={540} cy={1650} rx={r} ry={r * 0.25} fill="none" stroke={C.red} strokeWidth={8} opacity={1 - r / 1520} />;
          })}
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${60 + i * 180} ${1620 + (i % 2) * 30})`}><rect width={80} height={50} fill={C.wood} /><polygon points="-8,0 40,-40 88,0" fill="#3A3030" /></g>)}
        </Layer>
        <TitanNika y={1640} s={3.4} sil={ip(f, [0, 20], [1, 0.4])} />
        <Smoke x={540} y={1650} w={900} n={18} rise={700} r={120} op={0.6} />
        <Sparks n={30} color={C.red} size={7} op={0.8} />
      </Cam>
      <Title text={"GOD OF\nDESTRUCTION"} at={15} size={88} y={170} color="#C4223F" shadow="0 0 24px #000, 4px 4px 0 #000, 0 0 44px #8A233D" />
    </AbsoluteFill>
  );
};

// Scene 16 (1515-1635): ancient war. 1s Nika, 2s God of War, 3s Nidhogg wings
const S16: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#0b0a14' }}>
      <Cam c={() => ({ z: ip(f, [0, 30], [1.15, 1], eo), ox: 50, oy: 60 })} shk={[[108, 120, 8]]}>
        <FirstWorld battle flash={f > 108 ? 0.5 : 0} />
        <div style={{ position: 'absolute', left: 0, top: 130, width: 1080, height: 972, opacity: ip(f, [88, 100], [0, 1]) }}>
          <svg width={1080} height={972} viewBox="0 0 1000 900"><Nidhogg wings={ip(f, [88, 118], [0.05, 1])} head={0.6} /></svg>
        </div>
        <Fig x={240} y={1400} s={1.9} o={ip(f, [30, 45], [0, 1])}><Luffy nika sil={0.6} armL={40} armR={-40} /></Fig>
        <Fig x={840} y={1400} s={1.9} flip o={ip(f, [60, 75], [0, 1])}><GoW raise={0.4} /></Fig>
        <Layer>{Array.from({ length: 10 }).map((_, i) => <polygon key={i} points={`${40 + i * 110},1700 ${60 + i * 110},1660 ${100 + i * 110},1700`} fill="#2b2937" />)}</Layer>
        <Bolt seed={8} chance={f > 88 ? 0.5 : 0.1} />
      </Cam>
      <Overlay color={C.bolt} a={f > 110 ? ip(f, [110, 120], [0, 0.8]) : 0} />
    </AbsoluteFill>
  );
};

// Scene 17 (1635-1725): God of War vs Nidhogg, low angle
const S17: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#0b0a14' }}>
      <Cam c={() => ({ z: ip(f, [0, 90], [1, 1.1]), ox: 40, oy: 80 })} shk={[[60, 90, 10]]}>
        <FirstWorld battle flash={f > 60 && f % 14 < 2 ? 0.45 : 0} />
        <div style={{ position: 'absolute', left: 0, top: 80, width: 1080, height: 972 }}>
          <svg width={1080} height={972} viewBox="0 0 1000 900"><Nidhogg wings={ip(f, [60, 90], [0.1, 1])} head={ip(f, [30, 60], [0, 1], eo)} /></svg>
        </div>
        <Layer>
          <defs><radialGradient id="eyeL"><stop offset="0" stopColor="#F0A44A" stopOpacity={0.6} /><stop offset="1" stopColor="#F0A44A" stopOpacity={0} /></radialGradient></defs>
          <circle cx={560} cy={500} r={700} fill="url(#eyeL)" opacity={ip(f, [40, 60], [0, 1])} />
        </Layer>
        <Fig x={880} y={1250} s={0.55} filter="brightness(.2)"><Luffy nika sil={1} /></Fig>
        <Fig x={330} y={1750} s={3} filter="drop-shadow(0 0 20px #F0A44A)"><GoW raise={ip(f, [0, 30], [0, 1], eo)} /></Fig>
        <Bolt seed={4} chance={f > 60 ? 0.5 : 0} />
      </Cam>
    </AbsoluteFill>
  );
};

// Scene 18 (1725-1860): the alliance forms
const S18: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [0, 90, 125, 135], [1.25, 1.25, 1, 1.3], eio), ox: ip(f, [125, 135], [50, 70]), oy: 55 })}>
        <Village dark={0.5} storm={0.9} ruins red={0.3} />
        <Fig x={780} y={900} s={0.5}><Luffy nika sil={0.8} /></Fig>
        <Layer><ellipse cx={780} cy={900} rx={160} ry={60} fill={C.red} opacity={0.4} /></Layer>
        {[[80, 1400], [260, 1450], [640, 1450], [1000, 1400]].map(([x, y], i) => (
          <Fig key={i} x={x} y={y} s={1.9} o={ip(f, [90 + i * 5, 110 + i * 5], [0, 1])}><GiantFig v={i} /></Fig>
        ))}
        <Fig x={450} y={1260} s={2.5} o={ip(f, [0, 12], [0, 1])}>
          <GiantFig skin="#C6C6D0" hair="#D9D4CC" cloth="#34313E" armor="#66515B" wild beard={false} />
        </Fig>
        <Fig x={ip(f, [30, 60], [-100, 250], eo)} y={1700} s={1.1}><Zoro expr="angry" /></Fig>
        <Fig x={ip(f, [60, 90], [1180, 830], eo)} y={1700} s={1.1}><Sanji expr="angry" /></Fig>
      </Cam>
      <SpeedLines color="#fff" op={ip(f, [125, 135], [0, 0.6])} cx={760} cy={900} />
    </AbsoluteFill>
  );
};

// Scene 19 (1860-1935): stop Luffy. Three flash close-ups (0-30), formation (30-60), Nika's eyes (60-75)
const S19: React.FC = () => {
  const f = useCurrentFrame();
  const cu = f < 10 ? 'z' : f < 20 ? 's' : f < 30 ? 'l' : null;
  if (cu) {
    const bg = cu === 'z' ? '#12281d' : cu === 's' ? '#2a2410' : '#1f1a2e';
    return (
      <AbsoluteFill style={{ background: bg }}>
        <SpeedLines color={cu === 'z' ? '#3E9B62' : cu === 's' ? '#E9C45C' : '#C6C6D0'} op={0.8} />
        <Cam c={() => ({ z: 1 + (f % 10) * 0.012, oy: 50 })} shk={[[0, 30, 6]]}>
          {cu === 'z' && <Fig x={540} y={1850} s={2.9}><Zoro expr="angry" armL={30} armR={-60} /></Fig>}
          {cu === 's' && <Fig x={540} y={1850} s={2.9}><Sanji expr="angry" kick={-15} /></Fig>}
          {cu === 'l' && <Fig x={540} y={1900} s={2.5}><GiantFig skin="#C6C6D0" hair="#D9D4CC" cloth="#34313E" armor="#66515B" wild beard={false} expr="roar" /></Fig>}
        </Cam>
        <Overlay color="#fff" a={f % 10 < 2 ? 0.5 : 0} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [30, 75], [1, 1.1]), ox: 70, oy: 55 })} shk={[[62, 75, 14]]}>
        <Village dark={0.55} storm={1} ruins red={0.4} />
        <Fig x={780} y={1040} s={0.85}><Luffy nika armL={30} armR={-30} /></Fig>
        <Smoke x={780} y={1040} w={300} n={10} rise={400} r={80} op={0.6} />
        <Layer><circle cx={780} cy={742} r={ip(f, [62, 72], [0, 130])} fill={C.white} opacity={f > 62 ? 0.6 : 0} /></Layer>
        {[[90, 1450], [990, 1450]].map(([x, y], i) => <Fig key={i} x={x} y={y} s={1.5} flip={i === 1}><GiantFig v={i} weapon armR={-150} /></Fig>)}
        <Fig x={380} y={1500} s={2.0} rot={6}><GiantFig skin="#C6C6D0" hair="#D9D4CC" cloth="#34313E" armor="#66515B" wild beard={false} /></Fig>
        <Fig x={250} y={1740} s={1.1} o={ip(f, [30, 40], [0, 1])}><Zoro expr="angry" armR={-30} armL={40} /></Fig>
        <Fig x={560} y={1760} s={1.1} o={ip(f, [30, 40], [0, 1])}><Sanji expr="angry" kick={-25} /></Fig>
      </Cam>
    </AbsoluteFill>
  );
};

// Scene 20 (1935-2040): will Luffy lose control? Nika close-up, normal Luffy flash, split, merge, eye freeze
const S20: React.FC = () => {
  const f = useCurrentFrame();
  const merge = f >= 62;
  const nm = merge ? ip(f, [62, 88], [1, 0.6]) : 1;
  const sinB = merge ? ip(f, [62, 88], [1, 0.55]) : 1;
  const glowB = (merge ? ip(f, [62, 88], [1, 0.65]) : ip(f, [0, 10], [0.6, 1])) * (0.88 + 0.12 * Math.sin(f * 1.3));
  const splitOp = ip(f, [52, 56], [0, 1]) * ip(f, [62, 88], [1, 0]);
  return (
    <AbsoluteFill style={{ background: C.shadow }}>
      <Cam c={() => ({ z: ip(f, [88, 98], [1, 3.8], eo), ox: 66, oy: 46 })} shk={[[0, 6, 6]]}>
        <Village dark={0.9} red={0.8} />
        <Smoke x={540} y={1500} w={900} n={14} rise={900} r={120} op={0.6} />
        <FaceCU nikaMix={nm} glow={glowB} sin={sinB} shadow={0.55} lit={0.2} />
        {f >= 30 && f < 42 && <FaceCU nikaMix={0} glow={0} sin={0} shadow={0.1} lit={0.6} />}
        {splitOp > 0 && (
          <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 50% 0 0)', opacity: splitOp }}>
            <FaceCU nikaMix={0} glow={0} sin={0} shadow={0.1} lit={0.6} />
          </div>
        )}
        {splitOp > 0 && <div style={{ position: 'absolute', left: 536, top: 380, width: 8, height: 1060, background: C.white, opacity: splitOp, boxShadow: `0 0 30px ${C.white}` }} />}
      </Cam>
      <Overlay color="#000" a={f >= 98 ? 0 : 0} />
    </AbsoluteFill>
  );
};

// Scene 21 (2040-2115): final question, loops back into the Scene 1 composition
const S21: React.FC = () => {
  const f = useCurrentFrame();
  const loop = ip(f, [48, 74], [0, 1], eio);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Cam c={() => ({ z: ip(f, [45, 75], [1, 1.12], eio), ox: 34, oy: 50 })}>
        <Village dark={0.85} />
        <NikaShadow p={1 - loop} />
        <Fig x={540} y={1500} s={2.7} o={0.25 * (1 - loop)} filter="brightness(.5)"><Luffy sil={1} /></Fig>
        <Fig x={540} y={1560} s={2.4} o={1 - loop}><Luffy nika sil={1} glow={0} expr="grin" /></Fig>
        <Layer>
          <g opacity={ip(f, [30, 45], [0, 1]) * (1 - loop)}>
            <circle cx={600} cy={ 1560 - 348 * 2.4 } r={50} fill={C.white} opacity={0.4} />
            <ellipse cx={600} cy={1560 - 348 * 2.4} rx={20} ry={9} fill={C.white} />
          </g>
        </Layer>
        <div style={{ position: 'absolute', inset: 0, transform: FACE_T, opacity: loop }}>
          <FaceCU nikaMix={0} glow={0} sin={0} shift={0} shadow={0.8} />
        </div>
      </Cam>
      <Title text={"WHO IS\nTHE REAL\nVILLAIN?"} at={30} size={104} y={160} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN COMPONENT: sequences all 21 scenes at their exact start times (seconds * fps)
// Frames: 0,60,135,255,345,465,585,705,810,870,990,1080,1200,1275,1410,1515,1635,1725,1860,1935,2040 -> end 2115
// =============================================================================
const SCENES: [number, React.FC][] = [
  [0, S1], [2, S2], [4.5, S3], [8.5, S4], [11.5, S5], [15.5, S6], [19.5, S7], [23.5, S8], [27, S9], [29, S10], [33, S11],
  [36, S12], [40, S13], [42.5, S14], [47, S15], [50.5, S16], [54.5, S17], [57.5, S18], [62, S19], [64.5, S20], [68, S21],
];

const BlackNikaTheoryShort: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {SCENES.map(([t, Comp], i) => {
        const from = Math.round(t * fps);
        const end = i < SCENES.length - 1 ? Math.round(SCENES[i + 1][0] * fps) : durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={end - from}>
            <Comp />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export default BlackNikaTheoryShort;