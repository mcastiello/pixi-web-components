import { createSceneElement, createFilterDemo, updateProps } from './scene.js';

/** Applies the hue effect to the scene and lets the user toggle it. */
export default function HueEffectExample({
  height = 300,
  enabled = true,
} = {}) {
  let rotation = 0;
  const hue = createSceneElement('pixi-hue-effect', { rotation });
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    hue,
  );
  return createFilterDemo(height, filter, {
    tick: () => {
      return updateProps(hue, {
        rotation: (rotation = (rotation + 0.5) % 360),
      });
    },
  });
}
