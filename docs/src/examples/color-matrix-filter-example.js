import { configureFilterDemo } from './scene.js';

/** Shows how the color matrix filter changes the scene. */
export default function ColorMatrixFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-color-matrix-filter>
          <pixi-negative-effect></pixi-negative-effect>
          <pixi-hue-effect rotation="45"></pixi-hue-effect>
        </pixi-color-matrix-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-color-matrix-filter');
  filter.props = { enabled };
  return configureFilterDemo(canvas, filter, height);
}
