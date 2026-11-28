import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const compositionConfig = {
  id: 'Hello',
  durationInSeconds: 5,
  fps: 30,
  width: 1080,
  height: 1920,
};

const Hello: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#111', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{color: 'white', fontSize: 120, opacity}}>Hello</h1>
    </AbsoluteFill>
  );
};

export default Hello;
