import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the saturate effect to the scene and lets the user toggle it. */
export default function SaturateEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-saturate-effect', { amount: 1 }),
  );
  return createFilterDemo(height, filter);
}
