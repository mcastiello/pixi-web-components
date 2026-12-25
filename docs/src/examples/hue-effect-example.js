import { configureFilterDemo, updateProps } from './scene.js';

/** Applies the hue effect to the scene and lets the user toggle it. */
export default function HueEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
      <pixi-color-matrix-filter>
        <pixi-hue-effect rotation="0"></pixi-hue-effect>
      </pixi-color-matrix-filter>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-color-matrix-filter');
  const hue = filter.querySelector('pixi-hue-effect');
  filter.props = { enabled };

  let rotation = 0;
  return configureFilterDemo(canvas, filter, height, () => {
    rotation = (rotation + 0.5) % 360;
    updateProps(hue, { rotation });
  });
}
