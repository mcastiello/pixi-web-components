import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the to BGR effect to the scene and lets the user toggle it. */
export default function ToBGREffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-to-bgr-effect'),
  );
  return createFilterDemo(height, filter);
}
