import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the lsd effect to the scene and lets the user toggle it. */
export default function LsdEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-lsd-effect'),
  );
  return createFilterDemo(height, filter);
}
