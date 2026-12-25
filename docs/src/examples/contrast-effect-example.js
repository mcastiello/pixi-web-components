import { configureFilterDemo } from './scene.js';

/** Applies the contrast effect to the scene and lets the user toggle it. */
export default function ContrastEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
      <pixi-color-matrix-filter>
        <pixi-contrast-effect amount="0.75"></pixi-contrast-effect>
      </pixi-color-matrix-filter>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-color-matrix-filter');
  filter.props = { enabled };
  return configureFilterDemo(canvas, filter, height);
}
