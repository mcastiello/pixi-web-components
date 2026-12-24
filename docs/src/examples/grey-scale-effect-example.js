import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the grey scale effect to the scene and lets the user toggle it. */
export default function GreyScaleEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-grey-scale-effect', { amount: 0.2 }),
  );
  return createFilterDemo(height, filter);
}
