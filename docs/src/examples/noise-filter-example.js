import { configureFlyby } from './scene.js';

/** Shows how the noise filter changes the scene. */
export default function NoiseFilterExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-noise-filter noise="1"></pixi-noise-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  configureFlyby(canvas, height);
  return canvas;
}
