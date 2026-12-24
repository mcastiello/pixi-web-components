import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the vintage effect to the scene and lets the user toggle it. */
export default function VintageEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-vintage-effect'),
  );
  return createFilterDemo(height, filter);
}
