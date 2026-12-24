import { createSceneElement, createFilterDemo } from './scene.js';

/** Applies the technicolor effect to the scene and lets the user toggle it. */
export default function TechnicolorEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    createSceneElement('pixi-technicolor-effect'),
  );
  return createFilterDemo(height, filter);
}
