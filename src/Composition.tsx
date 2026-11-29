import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing, AbsoluteFill } from 'remotion';

// =============================================================================
// COMPOSITION CONFIG (Required for auto-discovery)
// =============================================================================
export const compositionConfig = {
  id: 'AkbarBirbalKhichdi',
  durationInSeconds: 10,
  fps: 30,
  width: 1920,
  height: 1080,
};

// =============================================================================
// PRE-GENERATED DATA (computed once, NOT during render)
// =============================================================================
const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
};

const STARS = Array.from({ length: 40 }, (_, i) => ({
  x: seededRandom(i + 1) * 100,
  y: seededRandom(i + 101) * 60,
  size: 3 + seededRandom(i + 201) * 5,
  phase: seededRandom(i + 301) * Math.PI * 2,
}));

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  x: (seededRandom(i + 401) - 0.5) * 120,
  speed: 0.6 + seededRandom(i + 501) * 0.8,
  offset: seededRandom(i + 601),
  size: 6 + seededRandom(i + 701) * 8,
}));

const COINS = Array.from({ length: 14 }, (_, i) => ({
  x: 10 + seededRandom(i + 801) * 80,
  delay: seededRandom(i + 901) * 40,
  size: 30 + seededRandom(i + 1001) * 24,
  speed: 0.8 + seededRandom(i + 1101) * 0.6,
}));

// =============================================================================
// HELPERS
// =============================================================================
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const fade = (frame: number, start: number, end: number) => {
  const fadeIn = interpolate(frame, [start, start + 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const fadeOut = interpolate(frame, [end - 12, end], [1, 0], clamp);
  return Math.min(fadeIn, fadeOut);
};

const captionStyle: React.CSSProperties = {
  margin: 0,
  color: '#fff6e0',
  fontSize: 64,
  fontWeight: 800,
  fontFamily: 'Georgia, serif',
  textAlign: 'center',
  lineHeight: 1.2,
  textShadow: '0 4px 20px rgba(0,0,0,0.9), 0 0 30px rgba(255,170,60,0.4)',
};

// Scene timings (frames @30fps, total 300)
const S1 = [0, 45];      // Challenge
const S2 = [45, 90];     // Washerman in river
const S3 = [90, 135];    // Courtier objects
const S4 = [135, 180];   // Birbal khichdi
const S5 = [180, 225];   // Akbar visits
const S6 = [225, 265];   // Birbal's reply
const S7 = [265, 300];   // Gold reward

// =============================================================================
// SCENE PIECES
// =============================================================================
const Caption: React.FC<{ text: string; opacity: number; y?: number }> = ({ text, opacity, y = 0 }) => (
  <div
    style={{
      position: 'absolute',
      left: '50%',
      top: '78%',
      width: '86%',
      transform: `translate(-50%, -50%) translateY(${y}px)`,
      opacity,
    }}
  >
    <p style={captionStyle}>{text}</p>
  </div>
);

const Crown: React.FC<{ scale: number }> = ({ scale }) => (
  <div style={{ transform: `scale(${scale})`, textAlign: 'center' }}>
    <div style={{ fontSize: 200, margin: 0, lineHeight: 1 }}>👑</div>
  </div>
);

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const AkbarBirbalKhichdi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Background color shifts: cold night -> warm dawn -> palace gold
  const bgTop = interpolate(
    frame,
    [0, 60, 100, 180, 300],
    [0x0b, 0x10, 0x3a, 0x2a, 0x3a],
    clamp
  );
  const bgMid = interpolate(frame, [0, 60, 100, 180, 300], [0x1a, 0x2c, 0x2a, 0x1a, 0x20], clamp);
  const bgBot = interpolate(frame, [0, 60, 100, 180, 300], [0x3d, 0x58, 0x4a, 0x2a, 0x10], clamp);

  const bg = `linear-gradient(180deg, rgb(${Math.round(bgTop)},${Math.round(bgMid)},${Math.round(
    bgBot
  )}) 0%, rgb(${Math.round(bgTop * 0.6)},${Math.round(bgMid * 0.6)},${Math.round(
    bgBot * 0.8
  )}) 100%)`;

  // Scene opacities
  const o1 = fade(frame, S1[0], S1[1]);
  const o2 = fade(frame, S2[0], S2[1]);
  const o3 = fade(frame, S3[0], S3[1]);
  const o4 = fade(frame, S4[0], S4[1]);
  const o5 = fade(frame, S5[0], S5[1]);
  const o6 = fade(frame, S6[0], S6[1]);
  const o7 = fade(frame, S7[0], S7[1]);

  // Scene 1 animations
  const crownScale = interpolate(frame, [0, 25], [0.2, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.7)),
  });
  const snowfallOn = interpolate(frame, [0, 10], [0, 1], clamp);

  // Scene 2: washerman in water + lamp pulse
  const shiver = Math.sin(frame * 1.8) * 4;
  const lampPulse = 0.7 + Math.sin(frame * 0.3) * 0.3;
  const waterWave = (i: number) => Math.sin(frame * 0.15 + i) * 12;

  // Scene 3: courtier
  const courtierX = interpolate(frame, [90, 108], [-20, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Scene 4/5: fire + pot
  const flameScale = 1 + Math.sin(frame * 0.5) * 0.12;
  const potSway = Math.sin(frame * 0.1) * 3;
  const akbarWalk = interpolate(frame, [180, 205], [-30, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Scene 7: coins rain
  const coinStart = S7[0];

  const renderFire = (x: string, y: string, scale = 1) => (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale * flameScale})`,
        fontSize: 150,
        filter: 'drop-shadow(0 0 40px rgba(255,140,30,0.9))',
      }}
    >
      🔥
    </div>
  );

  const renderTree = (opacity: number) => (
    <div style={{ opacity }}>
      {/* trunk */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '8%',
          width: 36,
          height: '48%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(90deg,#3b2415,#5a3820,#3b2415)',
          borderRadius: 12,
        }}
      />
      {/* branch */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '12%',
          width: 420,
          height: 26,
          transform: 'translateX(-30%)',
          background: 'linear-gradient(180deg,#5a3820,#3b2415)',
          borderRadius: 14,
        }}
      />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden', fontFamily: 'Georgia, serif' }}>
      {/* Stars (night scenes) */}
      {STARS.map((s, i) => {
        const starOpacity =
          interpolate(frame, [0, 100, 140], [1, 1, 0.1], clamp) *
          (0.5 + Math.sin(frame * 0.1 + s.phase) * 0.5);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              borderRadius: '50%',
              backgroundColor: '#e8f0ff',
              opacity: starOpacity * 0.8,
              boxShadow: '0 0 10px rgba(200,220,255,0.8)',
            }}
          />
        );
      })}

      {/* Snow in early scenes */}
      {frame < 100 &&
        STARS.slice(0, 30).map((s, i) => {
          const y = ((frame * (1.2 + s.size * 0.15) + s.y * 20) % 120) - 10;
          return (
            <div
              key={`snow-${i}`}
              style={{
                position: 'absolute',
                left: `${(s.x + Math.sin(frame * 0.05 + s.phase) * 3) % 100}%`,
                top: `${y}%`,
                width: s.size * 1.6,
                height: s.size * 1.6,
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                opacity: 0.55 * snowfallOn * interpolate(frame, [80, 100], [1, 0], clamp),
              }}
            />
          );
        })}

      {/* ============ SCENE 1: Challenge ============ */}
      <div style={{ opacity: o1 }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '36%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <Crown scale={crownScale} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '58%',
            transform: 'translate(-50%, -50%)',
            width: '86%',
          }}
        >
          <p
            style={{
              ...captionStyle,
              fontSize: 96,
              color: '#ffd76a',
              letterSpacing: 2,
            }}
          >
            Emperor Akbar's Challenge
          </p>
        </div>
        <Caption text="Stand all night in the icy Yamuna… win a bag of gold!" opacity={1} />
      </div>

      {/* ============ SCENE 2: Washerman in river ============ */}
      <div style={{ opacity: o2 }}>
        {/* Palace window with lamp */}
        <div
          style={{
            position: 'absolute',
            right: '10%',
            top: '16%',
            width: 120,
            height: 160,
            borderRadius: '60px 60px 8px 8px',
            backgroundColor: '#ffcf6b',
            opacity: lampPulse,
            boxShadow: `0 0 ${80 * lampPulse}px ${30 * lampPulse}px rgba(255,190,80,0.7)`,
          }}
        />
        {/* Water */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '56%',
            height: '30%',
            background: 'linear-gradient(180deg, rgba(60,130,200,0.75), rgba(20,50,110,0.95))',
          }}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${10 + i * 16}%`,
              top: `${57 + (i % 2) * 3}%`,
              width: 180,
              height: 8,
              borderRadius: 4,
              backgroundColor: 'rgba(220,240,255,0.5)',
              transform: `translateX(${waterWave(i)}px)`,
            }}
          />
        ))}
        {/* Washerman */}
        <div
          style={{
            position: 'absolute',
            left: '32%',
            top: '46%',
            transform: `translate(-50%, -50%) translateX(${shiver}px)`,
            fontSize: 150,
          }}
        >
          🥶
        </div>
        <Caption text="All night he stood, eyes fixed on a distant lamp" opacity={1} />
      </div>

      {/* ============ SCENE 3: Courtier objects ============ */}
      <div style={{ opacity: o3 }}>
        <div
          style={{
            position: 'absolute',
            left: '28%',
            top: '38%',
            transform: `translate(-50%, -50%) translateX(${courtierX}px)`,
            fontSize: 190,
          }}
        >
          😠
        </div>
        <div
          style={{
            position: 'absolute',
            left: '70%',
            top: '38%',
            transform: 'translate(-50%, -50%)',
            fontSize: 190,
          }}
        >
          👑
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '60%',
            transform: 'translate(-50%, -50%)',
            width: '86%',
          }}
        >
          <p style={{ ...captionStyle, fontSize: 80, color: '#ff8a7a' }}>
            "He took warmth from the lamp!"
          </p>
        </div>
        <Caption text="Akbar agreed — no gold for the washerman" opacity={1} />
      </div>

      {/* ============ SCENE 4: Birbal cooking khichdi ============ */}
      <div style={{ opacity: o4 }}>
        {renderTree(1)}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '38%',
            transform: `translate(-50%, -50%) rotate(${potSway}deg)`,
            fontSize: 130,
            transformOrigin: 'top center',
          }}
        >
          🍲
        </div>
        {renderFire('50%', '66%', 0.9)}
        <div
          style={{
            position: 'absolute',
            left: '22%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 170,
          }}
        >
          🧔
        </div>
        <Caption text={'"I am cooking khichdi. I will come once it is ready."'} opacity={1} />
      </div>

      {/* ============ SCENE 5: Akbar visits ============ */}
      <div style={{ opacity: o5 }}>
        {renderTree(1)}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '38%',
            transform: `translate(-50%, -50%) rotate(${potSway}deg)`,
            fontSize: 130,
          }}
        >
          🍲
        </div>
        {renderFire('50%', '66%', 0.9)}
        {/* ten feet marker */}
        <div
          style={{
            position: 'absolute',
            left: '60%',
            top: '44%',
            width: 6,
            height: '20%',
            backgroundColor: '#ffd76a',
            opacity: 0.8,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '66%',
            top: '53%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <p style={{ ...captionStyle, fontSize: 56, color: '#ffd76a' }}>10 feet!</p>
        </div>
        <div
          style={{
            position: 'absolute',
            left: '18%',
            top: '50%',
            transform: `translate(-50%, -50%) translateX(${akbarWalk}px)`,
            fontSize: 170,
          }}
        >
          🤴
        </div>
        <Caption text={'"Have you lost your mind, Birbal?"'} opacity={1} />
      </div>

      {/* ============ SCENE 6: Birbal's reply ============ */}
      <div style={{ opacity: o6 }}>
        <div
          style={{
            position: 'absolute',
            left: '30%',
            top: '36%',
            transform: 'translate(-50%, -50%)',
            fontSize: 190,
          }}
        >
          🧔
        </div>
        <div
          style={{
            position: 'absolute',
            left: '70%',
            top: '36%',
            transform: 'translate(-50%, -50%)',
            fontSize: 190,
          }}
        >
          🏮
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '36%',
            transform: 'translate(-50%, -50%)',
            fontSize: 90,
            color: '#ffd76a',
          }}
        >
          ≈
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '58%',
            transform: 'translate(-50%, -50%)',
            width: '86%',
          }}
        >
          <p style={{ ...captionStyle, fontSize: 72, color: '#ffd76a' }}>
            Palace lamp warms a man… so fire warms my pot!
          </p>
        </div>
        <Caption text="Birbal's wisdom revealed the truth" opacity={1} />
      </div>

      {/* ============ SCENE 7: Reward ============ */}
      <div style={{ opacity: interpolate(frame, [S7[0], S7[0] + 12], [0, 1], clamp) }}>
        {COINS.map((c, i) => {
          const t = Math.max(0, frame - coinStart - c.delay * 0.3);
          const y = -10 + t * 3.2 * c.speed;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${c.x}%`,
                top: `${y}%`,
                width: c.size,
                height: c.size,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #fff1a8, #e0a800)',
                boxShadow: '0 0 20px rgba(255,200,60,0.9)',
                transform: `rotateY(${t * 12}deg)`,
              }}
            />
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '38%',
            transform: `translate(-50%, -50%) scale(${interpolate(
              frame,
              [S7[0], S7[0] + 18],
              [0.3, 1],
              { ...clamp, easing: Easing.out(Easing.back(1.8)) }
            )})`,
            fontSize: 220,
          }}
        >
          💰
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '62%',
            transform: 'translate(-50%, -50%)',
            width: '86%',
          }}
        >
          <p style={{ ...captionStyle, fontSize: 100, color: '#ffd76a' }}>Justice Served!</p>
        </div>
        <Caption text="The washerman received his gold" opacity={1} />
      </div>

      {/* Fire embers drifting during Birbal scenes */}
      {frame >= 135 &&
        frame < 230 &&
        EMBERS.map((e, i) => {
          const t = ((frame * 0.012 * e.speed + e.offset) % 1);
          return (
            <div
              key={`ember-${i}`}
              style={{
                position: 'absolute',
                left: `calc(50% + ${e.x + Math.sin(frame * 0.1 + i) * 20}px)`,
                top: `${64 - t * 30}%`,
                width: e.size,
                height: e.size,
                borderRadius: '50%',
                backgroundColor: '#ffb347',
                opacity: (1 - t) * 0.8 * interpolate(frame, [135, 150, 215, 230], [0, 1, 1, 0], clamp),
                boxShadow: '0 0 12px rgba(255,150,40,0.9)',
              }}
            />
          );
        })}
    </AbsoluteFill>
  );
};

export default AkbarBirbalKhichdi;