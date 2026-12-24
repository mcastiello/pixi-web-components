import { createSceneElement } from './scene.js';
/** Demonstrates circle drawing in a Pixi graphics element. */
export default function CircleExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-circle',
        { x: 110, y: 110, radius: 100 },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
