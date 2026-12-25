import { configureFilterDemo } from './scene.js';

/** Applies the grey scale effect to the scene and lets the user toggle it. */
export default function GreyScaleEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
      <pixi-color-matrix-filter>
        <pixi-grey-scale-effect amount="0.2"></pixi-grey-scale-effect>
      </pixi-color-matrix-filter>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-color-matrix-filter');
  filter.props = { enabled };
  return configureFilterDemo(canvas, filter, height);
}
