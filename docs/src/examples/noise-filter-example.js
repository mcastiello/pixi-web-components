import { createSceneElement, createFlyby } from './scene.js';

/** Shows how the noise filter changes the scene. */
export default function NoiseFilterExample({ height = 300 } = {}) {
  const { canvas, ship } = createFlyby(height);
  ship.append(createSceneElement('pixi-noise-filter', { noise: 1 }));
  return canvas;
}
