import { configureFilterDemo } from './scene.js';

/** Shows how the blur filter changes the scene. */
export default function BlurFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-blur-filter
          quality="2"
          repeat-edge-pixels
          blur="0.5"
        ></pixi-blur-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-blur-filter');
  filter.props = { enabled };
  return configureFilterDemo(canvas, filter, height);
}
