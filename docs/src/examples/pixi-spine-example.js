import '@mcastiello/pixi-web-components-spine';
import {
  assetBaseUrl,
  createButton,
  createControls,
  createSceneElement,
  updateProps,
  wrapDemo,
} from './scene.js';

/** Switches between Spine animations and pauses their playback. */
export default function PixiSpineExample({ height = 240 } = {}) {
  const rig = createSceneElement('pixi-spine', {
    resource: 'beaconSkeleton',
    atlas: 'beaconAtlas',
    animation: 'hover',
    loop: true,
    defaultMix: 0.15,
  });
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: {
        beaconSkeleton: assetBaseUrl + 'spine-beacon/beacon.json',
        beaconAtlas: assetBaseUrl + 'spine-beacon/beacon.atlas',
      },
      onResize: ({ width, height }) => {
        return updateProps(rig, { x: width / 2, y: height / 2 });
      },
    },
    rig,
  );

  const hover = createButton('Hover', () => {
    return select('hover');
  });
  const scan = createButton('Scan', () => {
    return select('scan');
  });
  const pause = createButton('Pause', () => {
    const paused = !rig.props.paused;
    updateProps(rig, { paused });
    pause.setAttribute('aria-pressed', String(paused));
  });
  /** Selects a Spine animation and updates the pressed buttons. */
  function select(animation) {
    updateProps(rig, { animation });
    hover.setAttribute('aria-pressed', String(animation === 'hover'));
    scan.setAttribute('aria-pressed', String(animation === 'scan'));
  }

  select('hover');
  pause.setAttribute('aria-pressed', 'false');
  for (const control of [hover, scan, pause]) {
    control.disabled = true;
  }
  rig.addEventListener('spine-ready', () => {
    for (const control of [hover, scan, pause]) {
      control.disabled = false;
    }
  });
  return wrapDemo(canvas, createControls(hover, scan, pause));
}
