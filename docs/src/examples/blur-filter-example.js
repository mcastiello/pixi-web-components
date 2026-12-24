import { createSceneElement, createFilterDemo } from './scene.js';

/** Shows how the blur filter changes the scene. */
export default function BlurFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement('pixi-blur-filter', {
    enabled,
    quality: 2,
    repeatEdgePixels: true,
    blur: 0.5,
  });
  return createFilterDemo(height, filter, { onShip: true });
}
