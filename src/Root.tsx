import {Composition} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';
import * as mod from './Composition';
import fallback from './config.json';

loadAnton();
loadBebas();

const m = mod as any;
const Comp = m.default ?? m.MyComp;
const cfg = m.compositionConfig ?? {};

const fps = cfg.fps ?? fallback.fps;
const width = cfg.width ?? fallback.width;
const height = cfg.height ?? fallback.height;
const durationInFrames =
  cfg.durationInFrames ??
  (cfg.durationInSeconds
    ? Math.round(cfg.durationInSeconds * fps)
    : fallback.durationInFrames);

export const Root = () => {
  return (
    <Composition
      id="Main"
      component={Comp}
      durationInFrames={durationInFrames}
      fps={fps}
      width={width}
      height={height}
    />
  );
};
