import { createSceneElement, createFilterDemo, updateProps } from './scene.js';

/** Shows how the alpha filter changes the scene. */
export default function AlphaFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  let alpha = 0.5;
  let speed = 0.1;
  const filter = createSceneElement('pixi-alpha-filter', { enabled, alpha });
  return createFilterDemo(height, filter, {
    onShip: true,
    tick: () => {
      if (alpha >= 0.8 || alpha <= 0.2) {
        speed *= -1;
      }
      alpha += speed;
      updateProps(filter, { alpha });
    },
  });
}
