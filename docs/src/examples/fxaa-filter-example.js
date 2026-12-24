import { createSceneElement, createFilterDemo } from './scene.js';

/** Shows how the FXAA filter changes the scene. */
export default function FXAAFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  return createFilterDemo(
    height,
    createSceneElement('pixi-fxaa-filter', { enabled }),
    { onShip: true },
  );
}
