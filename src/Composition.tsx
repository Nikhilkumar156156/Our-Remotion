import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing, AbsoluteFill, Sequence, spring } from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// Walk 90 | Notice 40 | Reveal 40 | Talk 90 | Outro 40 = 300 frames
// =============================================================================
export const compositionConfig = {
  id: 'CatCowTalkAboutTheWorld',
  durationInSeconds: 10,
  fps: 30,
  width: 1080,
  height: 1920,
};

const FONT = "'Anton','Bebas Neue','Impact','Arial Black',sans-serif";
const C = {
  ink: '#2a1a12',
  gold: '#FFD447',
  white: '#FFFFFF',
  red: '#F1273F',
  skin: '#E9AE86',
  grass: '#6CC24A',
  grassDark: '#4FA336',
  water: '#2FA8E8',
  waterLight: '#8FDBFF',
};

const ip = (f: number, i: number[], o: number[], easing?: (t: number) => number): number =>
  interpolate(f, i, o, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

const outlineText: React.CSSProperties = {
  fontFamily: FONT,
  margin: 0,
  lineHeight: 1.05,
  WebkitTextStroke: '8px #2a1a12',
  paintOrder: 'stroke fill',
  textShadow: '0 8px 0 #2a1a12',
};

const starPoints = (spikes: number, outer: number, inner: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / spikes;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
};

const seeded = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

const CLOUDS = Array.from({ length: 6 }, (_, i) => ({
  x: seeded(i + 1) * 1400,
  y: 120 + seeded(i + 20) * 600,
  s: 0.8 + seeded(i + 40) * 1.1,
  v: 0.6 + seeded(i + 60) * 1.2,
}));

const FxLayer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const CloudShape: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.92}>
    <circle cx={0} cy={0} r={60} />
    <circle cx={70} cy={-25} r={78} />
    <circle cx={145} cy={0} r={58} />
    <rect x={-40} y={0} width={230} height={55} rx={27} />
  </g>
);

// =============================================================================
// WORLD: sky, hills, river, bank, bridge
// =============================================================================
const World: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#4FC3FF 0%,#A8E4FF 45%,#FFF1C9 70%)' }}>
      <FxLayer>
        <circle cx={880} cy={330} r={110} fill="#FFE27A" />
        <circle cx={880} cy={330} r={150} fill="#FFE27A" opacity={0.3} />
        {CLOUDS.map((c, i) => (
          <CloudShape key={i} x={((c.x + f * c.v) % 1500) - 250} y={c.y} s={c.s} />
        ))}
        <path d="M0 1000 Q200 820 420 960 T820 930 T1080 980 V1300 H0Z" fill="#8FD36B" />
        <path d="M0 1080 Q260 950 520 1060 T1080 1040 V1300 H0Z" fill={C.grass} />
        <rect x={0} y={1140} width={1080} height={200} fill={C.grassDark} />
        <rect x={0} y={1140} width={1080} height={40} fill={C.grass} />
        <rect x={0} y={1340} width={1080} height={420} fill={C.water} />
        {[0, 1, 2, 3, 4].map((i) => {
          const off = ((f * (3 + i)) % 400) - 200;
          return (
            <path
              key={i}
              d={`M${-200 + off + i * 260} ${1400 + i * 70} q60 -26 120 0 t120 0 t120 0`}
              stroke={C.waterLight}
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
              opacity={0.8}
            />
          );
        })}
        <path d="M0 1740 Q300 1690 600 1740 T1080 1720 V1920 H0Z" fill={C.grassDark} />
        <rect x={-20} y={1370} width={1120} height={50} rx={25} fill="#9A6535" stroke={C.ink} strokeWidth={6} />
        {[100, 330, 560, 790, 1000].map((x) => (
          <circle key={x} cx={x} cy={1395} r={14} fill="#B77C45" stroke={C.ink} strokeWidth={4} />
        ))}
      </FxLayer>
    </AbsoluteFill>
  );
};

const Tree: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.12) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-45} y={-420} width={90} height={430} rx={30} fill="#8A5A33" stroke={C.ink} strokeWidth={7} />
      <g transform={`rotate(${sway} 0 -420)`}>
        <circle cx={-150} cy={-500} r={150} fill="#3E9B3A" stroke={C.ink} strokeWidth={7} />
        <circle cx={150} cy={-500} r={150} fill="#3E9B3A" stroke={C.ink} strokeWidth={7} />
        <circle cx={0} cy={-600} r={170} fill="#4DB048" stroke={C.ink} strokeWidth={7} />
        <circle cx={0} cy={-470} r={140} fill="#4DB048" />
        {[[-120, -520], [100, -440], [10, -640], [160, -560]].map(([ax, ay], i) => (
          <circle key={i} cx={ax} cy={ay} r={18} fill={C.red} stroke={C.ink} strokeWidth={4} />
        ))}
      </g>
    </g>
  );
};

// =============================================================================
// CHARACTERS
// =============================================================================
const Man: React.FC<{ x: number; y: number; s: number; walking: boolean; wonder?: boolean }> = ({
  x, y, s, walking, wonder,
}) => {
  const f = useCurrentFrame();
  const sw = walking ? Math.sin(f * 0.5) : 0;
  const bob = walking ? Math.abs(Math.sin(f * 0.5)) * -10 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <line x1={-18} y1={-130} x2={-18 + sw * 34} y2={0} stroke="#2B4A8B" strokeWidth={30} strokeLinecap="round" />
      <line x1={18} y1={-130} x2={18 - sw * 34} y2={0} stroke="#2B4A8B" strokeWidth={30} strokeLinecap="round" />
      <ellipse cx={-18 + sw * 34 + 8} cy={4} rx={26} ry={12} fill={C.ink} />
      <ellipse cx={18 - sw * 34 + 8} cy={4} rx={26} ry={12} fill={C.ink} />
      <rect x={-48} y={-290} width={96} height={170} rx={36} fill="#D9503A" stroke={C.ink} strokeWidth={6} />
      <line x1={-44} y1={-260} x2={-44 - sw * 26} y2={-170} stroke={C.skin} strokeWidth={24} strokeLinecap="round" />
      {wonder ? (
        <line x1={44} y1={-260} x2={92} y2={-330} stroke={C.skin} strokeWidth={24} strokeLinecap="round" />
      ) : (
        <line x1={44} y1={-260} x2={44 + sw * 26} y2={-170} stroke={C.skin} strokeWidth={24} strokeLinecap="round" />
      )}
      <circle cx={0} cy={-340} r={50} fill={C.skin} stroke={C.ink} strokeWidth={6} />
      <circle cx={16} cy={-346} r={8} fill={C.ink} />
      <circle cx={-14} cy={-346} r={8} fill={C.ink} />
      {wonder ? (
        <ellipse cx={4} cy={-318} rx={10} ry={13} fill="#4a1218" />
      ) : (
        <path d="M-12 -320 Q4 -306 20 -320" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
      <path d="M-62 -372 Q0 -450 62 -372 Z" fill="#C79A4A" stroke={C.ink} strokeWidth={6} />
      <ellipse cx={0} cy={-372} rx={76} ry={14} fill="#D8AE5E" stroke={C.ink} strokeWidth={6} />
    </g>
  );
};

const Cat: React.FC<{ x: number; y: number; s: number; talk: boolean }> = ({ x, y, s, talk }) => {
  const f = useCurrentFrame();
  const tail = Math.sin(f * 0.2) * 14;
  const mouth = talk ? 4 + Math.abs(Math.sin(f * 0.9)) * 10 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M40 -20 Q130 -20 120 -110 Q${112 + tail} -170 ${80 + tail} -150`} stroke="#E88B3A" strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-55} rx={55} ry={62} fill="#F29A47" stroke={C.ink} strokeWidth={6} />
      <ellipse cx={0} cy={-35} rx={30} ry={38} fill="#FFE2BC" />
      <ellipse cx={-26} cy={-6} rx={22} ry={11} fill="#F29A47" stroke={C.ink} strokeWidth={5} />
      <ellipse cx={26} cy={-6} rx={22} ry={11} fill="#F29A47" stroke={C.ink} strokeWidth={5} />
      <polygon points="-52,-150 -44,-205 -8,-170" fill="#F29A47" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <polygon points="52,-150 44,-205 8,-170" fill="#F29A47" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={0} cy={-125} r={52} fill="#F29A47" stroke={C.ink} strokeWidth={6} />
      <path d="M-10 -170 v22 M0 -172 v26 M10 -170 v22" stroke="#C86A1E" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={-20} cy={-125} rx={9} ry={13} fill={C.ink} />
      <ellipse cx={20} cy={-125} rx={9} ry={13} fill={C.ink} />
      <circle cx={-17} cy={-130} r={3.5} fill="#fff" />
      <circle cx={23} cy={-130} r={3.5} fill="#fff" />
      <polygon points="-6,-108 6,-108 0,-99" fill="#FF7A8A" />
      {talk ? (
        <ellipse cx={0} cy={-92} rx={10} ry={mouth} fill="#4a1218" />
      ) : (
        <path d="M-12 -94 Q0 -86 12 -94" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
      <g stroke={C.ink} strokeWidth={3} strokeLinecap="round">
        <line x1={-26} y1={-104} x2={-74} y2={-112} />
        <line x1={-26} y1={-98} x2={-74} y2={-94} />
        <line x1={26} y1={-104} x2={74} y2={-112} />
        <line x1={26} y1={-98} x2={74} y2={-94} />
      </g>
    </g>
  );
};

const Cow: React.FC<{ x: number; y: number; s: number; talk: boolean }> = ({ x, y, s, talk }) => {
  const f = useCurrentFrame();
  const tail = Math.sin(f * 0.25) * 12;
  const mouth = talk ? 4 + Math.abs(Math.sin(f * 0.8 + 1)) * 12 : 0;
  const blink = Math.sin(f * 0.11) > 0.96 ? 0.1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M130 -140 Q${170 + tail} -120 ${160 + tail} -60`} stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />
      <ellipse cx={160 + tail} cy={-50} rx={14} ry={22} fill="#3a2a22" />
      <ellipse cx={20} cy={-100} rx={150} ry={92} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <path d="M-40 -170 Q-10 -150 -30 -120 Q-70 -110 -70 -145 Z" fill="#2c2420" />
      <path d="M60 -150 Q110 -165 120 -120 Q90 -90 55 -110 Z" fill="#2c2420" />
      <path d="M-10 -60 Q30 -40 60 -70 Q40 -30 0 -32 Z" fill="#2c2420" />
      <rect x={-90} y={-30} width={46} height={34} rx={16} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <rect x={90} y={-30} width={46} height={34} rx={16} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <rect x={-90} y={-8} width={46} height={14} rx={6} fill="#3a2a22" />
      <rect x={90} y={-8} width={46} height={14} rx={6} fill="#3a2a22" />
      <g transform="translate(-135 -150)">
        <ellipse cx={-34} cy={-26} rx={34} ry={20} fill="#fff" stroke={C.ink} strokeWidth={6} transform="rotate(-25 -34 -26)" />
        <ellipse cx={34} cy={-26} rx={34} ry={20} fill="#fff" stroke={C.ink} strokeWidth={6} transform="rotate(25 34 -26)" />
        <path d="M-22 -50 Q-34 -92 -52 -86" stroke="#F2E1B5" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M22 -50 Q34 -92 52 -86" stroke="#F2E1B5" strokeWidth={14} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={0} rx={62} ry={72} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <ellipse cx={-30} cy={-34} rx={24} ry={20} fill="#2c2420" />
        <ellipse cx={0} cy={44} rx={50} ry={34} fill="#FFB5C2" stroke={C.ink} strokeWidth={6} />
        <ellipse cx={-17} cy={42} rx={6} ry={9} fill="#B8586C" />
        <ellipse cx={17} cy={42} rx={6} ry={9} fill="#B8586C" />
        {talk && <ellipse cx={0} cy={66} rx={16} ry={mouth} fill="#4a1218" />}
        <g transform={`scale(1 ${blink})`}>
          <ellipse cx={-26} cy={-6} rx={11} ry={15} fill={C.ink} />
          <ellipse cx={26} cy={-6} rx={11} ry={15} fill={C.ink} />
          <circle cx={-23} cy={-11} r={4} fill="#fff" />
          <circle cx={29} cy={-11} r={4} fill="#fff" />
        </g>
        <g stroke={C.ink} strokeWidth={4} strokeLinecap="round">
          <line x1={-38} y1={-18} x2={-50} y2={-28} />
          <line x1={-32} y1={-22} x2={-38} y2={-36} />
          <line x1={38} y1={-18} x2={50} y2={-28} />
          <line x1={32} y1={-22} x2={38} y2={-36} />
        </g>
        {[-34, -12, 12, 34].map((fx, i) => (
          <g key={i} transform={`translate(${fx} ${-72 + Math.abs(i - 1.5) * 4})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r={8} fill={i % 2 ? '#FF7AC8' : '#FFE04A'} stroke={C.ink} strokeWidth={2} />
            ))}
            <circle r={5} fill="#fff" />
          </g>
        ))}
      </g>
    </g>
  );
};

const Globe: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const f = useCurrentFrame();
  const off = (f * 4) % (r * 4);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id="globeClip">
          <circle r={r} />
        </clipPath>
      </defs>
      <circle r={r + 30} fill="#fff" opacity={0.25} />
      <circle r={r} fill="#2A8CE8" />
      <g clipPath="url(#globeClip)" fill="#4CB84C">
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${-off + k * r * 4 - r} 0)`}>
            <ellipse cx={0} cy={-r * 0.3} rx={r * 0.6} ry={r * 0.35} />
            <ellipse cx={r * 1.3} cy={r * 0.25} rx={r * 0.5} ry={r * 0.4} />
            <ellipse cx={r * 2.4} cy={-r * 0.1} rx={r * 0.45} ry={r * 0.3} />
          </g>
        ))}
        <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.5} ry={r * 0.3} fill="#fff" opacity={0.18} />
      </g>
      <circle r={r} fill="none" stroke={C.ink} strokeWidth={8} />
    </g>
  );
};

// =============================================================================
// TEXT HELPERS
// =============================================================================
const Caption: React.FC<{ text: string; hi?: string; delay?: number; top?: number; size?: number }> = ({
  text, hi, delay = 0, top = 1560, size = 84,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 10, stiffness: 170 } });
  return (
    <div
      style={{
        position: 'absolute', left: 60, right: 60, top, textAlign: 'center',
        transform: `scale(${0.6 + 0.4 * Math.min(p, 1.2)}) rotate(${(1 - Math.min(p, 1)) * 4}deg)`,
        opacity: ip(f - delay, [0, 2], [0, 1]),
      }}
    >
      <p style={{ ...outlineText, fontSize: size, color: C.white }}>
        {text} {hi ? <span style={{ color: C.gold }}>{hi}</span> : null}
      </p>
    </div>
  );
};

const Bubble: React.FC<{ text: string; left: number; top: number; tailLeft?: boolean; delay: number; color?: string }> = ({
  text, left, top, tailLeft = true, delay, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 9, stiffness: 190 } });
  return (
    <div
      style={{
        position: 'absolute', left, top, width: 600, height: 230,
        transformOrigin: tailLeft ? '15% 100%' : '85% 100%',
        transform: `scale(${Math.min(p, 1.15)})`,
        opacity: ip(f - delay, [0, 2], [0, 1]),
      }}
    >
      <svg width={600} height={270} viewBox="0 0 600 270" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path
          d={
            tailLeft
              ? 'M50 6 H550 Q594 6 594 50 V160 Q594 204 550 204 H200 L120 262 L130 204 H50 Q6 204 6 160 V50 Q6 6 50 6 Z'
              : 'M50 6 H550 Q594 6 594 50 V160 Q594 204 550 204 H470 L480 262 L400 204 H50 Q6 204 6 160 V50 Q6 6 50 6 Z'
          }
          fill="#fff" stroke={C.ink} strokeWidth={8}
        />
      </svg>
      <p style={{ position: 'absolute', left: 20, right: 20, top: 34, textAlign: 'center', margin: 0, fontFamily: FONT, fontSize: 68, lineHeight: 1.05, color }}>
        {text}
      </p>
    </div>
  );
};

const Flash: React.FC<{ at: number; dur?: number; peak?: number }> = ({ at, dur = 6, peak = 0.8 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: '#fff', opacity: ip(f, [at, at + 2, at + dur], [0, peak, 0]), pointerEvents: 'none' }} />;
};

// =============================================================================
// MAIN STORY SCENE
// =============================================================================
const StoryScene: React.FC = () => {
  const f = useCurrentFrame();
  const walkX = ip(f, [0, 90], [-140, 380], Easing.inOut(Easing.quad));
  const walking = f < 90;
  const noticed = f >= 90;
  const talkOn = f >= 130;
  const catTalks = talkOn && ((f >= 140 && f < 175) || (f >= 215 && f < 245));
  const cowTalks = talkOn && ((f >= 175 && f < 215) || (f >= 245 && f < 262));

  const cam = ip(f, [88, 130], [1, 1.45], Easing.inOut(Easing.cubic));
  const camX = ip(f, [88, 130], [0, -280], Easing.inOut(Easing.cubic));
  const camY = ip(f, [88, 130], [0, -140], Easing.inOut(Easing.cubic));
  const bump = ip(f, [90, 94, 102], [0, 14, 0]);
  const burst = ip(f, [90, 108], [0, 1]);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY - bump}px) scale(${cam})`,
          transformOrigin: '540px 1150px',
        }}
      >
        <World />
        <FxLayer>
          <Tree x={800} y={1220} s={1} />
          <Cat x={640} y={1235} s={0.95} talk={catTalks} />
          <Cow x={905} y={1250} s={0.85} talk={cowTalks} />
          <Man x={walkX} y={1395} s={0.95} walking={walking} wonder={noticed && f < 130} />
          {burst > 0 && burst < 1 && (
            <g transform={`translate(${walkX + 10} ${1010 - burst * 30}) scale(${0.4 + burst})`} opacity={1 - burst * burst}>
              <polygon points={starPoints(10, 100, 55)} fill={C.gold} stroke={C.ink} strokeWidth={8} />
              <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={C.red} stroke={C.ink} strokeWidth={4} paintOrder="stroke">!</text>
            </g>
          )}
          {f > 130 &&
            [0, 1, 2].map((i) => {
              const t = ((f * 2 + i * 40) % 120) / 120;
              return (
                <text key={i} x={880 + i * 40 - 40} y={1000 - t * 160} fontSize={46} opacity={1 - t} textAnchor="middle">♥</text>
              );
            })}
        </FxLayer>
      </AbsoluteFill>

      {f >= 140 && f < 262 && (
        <FxLayer>
          <g
            transform={`translate(540 640) scale(${spring({ frame: f - 140, fps: 30, config: { damping: 8, stiffness: 120 } })}) translate(-540 -640)`}
            opacity={ip(f, [252, 262], [1, 0])}
          >
            <Globe x={540} y={640} r={120} />
          </g>
        </FxLayer>
      )}

      <Sequence from={0} durationInFrames={90}>
        <Caption text="A MAN WALKS ACROSS" hi="A RIVER..." delay={4} />
      </Sequence>
      <Sequence from={90} durationInFrames={50}>
        <Caption text="HE SEES A CAT &" hi="A BEAUTIFUL COW!" delay={2} />
      </Sequence>
      <Sequence from={140} durationInFrames={122}>
        <Caption text="THEY TALK ABOUT" hi="THE WORLD" delay={0} top={1620} size={78} />
      </Sequence>

      {f >= 140 && f < 180 && <Bubble text="THE WORLD IS ROUND!" left={60} top={230} delay={140} />}
      {f >= 178 && f < 220 && <Bubble text="AND SO BEAUTIFUL!" left={420} top={330} tailLeft={false} delay={178} color="#C23A7A" />}
      {f >= 216 && f < 262 && <Bubble text="WHO'S GOT SNACKS?" left={60} top={230} delay={216} />}

      <Flash at={90} dur={6} peak={0.7} />
      <Flash at={138} dur={5} peak={0.5} />
    </AbsoluteFill>
  );
};

const SceneOutro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 9, stiffness: 150 } });
  const p2 = spring({ frame: f - 12, fps, config: { damping: 8, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #FFE9A8 0%, #FFB966 60%, #E8703A 100%)' }}>
      <FxLayer>
        {Array.from({ length: 14 }, (_, i) => (
          <polygon key={i} points="0,-20 1500,-90 1500,90" fill="#fff" opacity={0.12} transform={`translate(540 960) rotate(${i * (360 / 14) + f * 1.5})`} />
        ))}
        <Globe x={540} y={820} r={190} />
        <g transform="translate(220 1260) scale(0.9)"><Cat x={0} y={0} s={1} talk={false} /></g>
        <g transform="translate(760 1280) scale(0.8)"><Cow x={0} y={0} s={1} talk={false} /></g>
      </FxLayer>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', transform: `scale(${0.5 + 0.5 * Math.min(p, 1.2)})` }}>
        <p style={{ ...outlineText, fontSize: 170, color: C.white }}>THE END?</p>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', transform: `scale(${0.5 + 0.5 * Math.min(p2, 1.2)})`, opacity: ip(f, [12, 15], [0, 1]) }}>
        <p style={{ ...outlineText, fontSize: 84, color: C.gold }}>WHAT WOULD YOU</p>
        <p style={{ ...outlineText, fontSize: 84, color: C.white }}>ASK THEM?</p>
      </div>
      <Flash at={0} dur={6} peak={0.9} />
    </AbsoluteFill>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const CatCowTalkAboutTheWorld: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#08090F' }}>
    <Sequence from={0} durationInFrames={260}>
      <StoryScene />
    </Sequence>
    <Sequence from={260} durationInFrames={40}>
      <SceneOutro />
    </Sequence>
  </AbsoluteFill>
);

export default CatCowTalkAboutTheWorld;