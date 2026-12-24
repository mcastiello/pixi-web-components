import { createSceneElement, createFilterDemo } from './scene.js';

/** Shows how the color matrix filter changes the scene. */
export default function ColorMatrixFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-negative-effect'),
    createSceneElement('pixi-hue-effect', { rotation: 45 }),
  );
  return createFilterDemo(height, filter, { onShip: true });
}
