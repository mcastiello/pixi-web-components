import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the brightness effect to the scene and lets the user toggle it. */
export default function BrightnessEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-brightness-effect', { amount: 2 }),
  );
  return createFilterDemo(height, filter);
}
