import { configureFilterDemo } from './scene.js';

/** Shows how the FXAA filter changes the scene. */
export default function FXAAFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-fxaa-filter></pixi-fxaa-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-fxaa-filter');
  filter.props = { enabled };
  return configureFilterDemo(canvas, filter, height);
}
