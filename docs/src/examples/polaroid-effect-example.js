import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the polaroid effect to the scene and lets the user toggle it. */
export default function PolaroidEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-polaroid-effect'),
  );
  return createFilterDemo(height, filter);
}
