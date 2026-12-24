import { createSceneElement } from './scene.js';
/** Demonstrates rectangle drawing in a Pixi graphics element. */
export default function RectangleExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-rectangle',
        { x: 10, y: 10, width: 200, height: 200 },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
      createSceneElement(
        'pixi-rectangle',
        { x: 250, y: 10, width: 200, height: 200, borderRadius: 10 },
        createSceneElement('pixi-line-style', { color: 0x00ff00, width: 10 }),
      ),
    ),
  );
  return canvas;
}
