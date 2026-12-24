import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the browni effect to the scene and lets the user toggle it. */
export default function BrowniEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-browni-effect'),
  );
  return createFilterDemo(height, filter);
}
