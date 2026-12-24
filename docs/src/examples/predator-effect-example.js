import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the predator effect to the scene and lets the user toggle it. */
export default function PredatorEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-predator-effect'),
  );
  return createFilterDemo(height, filter);
}
