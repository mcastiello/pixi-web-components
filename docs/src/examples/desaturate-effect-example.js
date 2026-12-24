import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the desaturate effect to the scene and lets the user toggle it. */
export default function DesaturateEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-desaturate-effect'),
  );
  return createFilterDemo(height, filter);
}
