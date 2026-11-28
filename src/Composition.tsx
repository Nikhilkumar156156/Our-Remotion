import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const MyComp = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  const scale = interpolate(frame, [0, 60], [0.6, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <h1 style={{color: 'white', fontSize: 120, opacity, transform: `scale(${scale})`}}>
        Hello from my phone
      </h1>
    </AbsoluteFill>
  );
};
