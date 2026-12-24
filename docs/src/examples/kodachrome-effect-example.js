import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the kodachrome effect to the scene and lets the user toggle it. */
export default function KodachromeEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-kodachrome-effect'),
  );
  return createFilterDemo(height, filter);
}
