import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the color tone effect to the scene and lets the user toggle it. */
export default function ColorToneEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-color-tone-effect', {
      desaturation: 0.5,
      toned: 0.5,
      lightColor: 0x44e580,
      darkColor: 0x00ff34,
    }),
  );
  return createFilterDemo(height, filter);
}
