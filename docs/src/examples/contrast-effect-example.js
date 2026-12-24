import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the contrast effect to the scene and lets the user toggle it. */
export default function ContrastEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-contrast-effect', { amount: 0.75 }),
  );
  return createFilterDemo(height, filter);
}
