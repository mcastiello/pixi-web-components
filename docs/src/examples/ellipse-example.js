import { createSceneElement } from './scene.js';
/** Demonstrates ellipse drawing in a Pixi graphics element. */
export default function EllipseExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-ellipse',
        { x: 210, y: 110, width: 200, height: 100 },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
