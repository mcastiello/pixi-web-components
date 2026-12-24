import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the black and white effect to the scene and lets the user toggle it. */
export default function BlackAndWhiteEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-black-and-white-effect'),
  );
  return createFilterDemo(height, filter);
}
