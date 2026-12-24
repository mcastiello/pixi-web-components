import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the night effect to the scene and lets the user toggle it. */
export default function NightEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-night-effect', { amount: 0.75 }),
  );
  return createFilterDemo(height, filter);
}
