import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the negative effect to the scene and lets the user toggle it. */
export default function NegativeEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-negative-effect'),
  );
  return createFilterDemo(height, filter);
}
