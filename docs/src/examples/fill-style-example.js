import { createSceneElement } from './scene.js';
/** Demonstrates fill style drawing in a Pixi graphics element. */
export default function FillStyleExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-star',
        { x: 50, y: 95, radius: 80 },
        createSceneElement('pixi-fill-style', { color: 0xffff00, alpha: 0.75 }),
      ),
    ),
  );
  return canvas;
}
