import { createSceneElement } from './scene.js';
/** Demonstrates polygon drawing in a Pixi graphics element. */
export default function PolygonExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-polygon',
        {},
        createSceneElement('pixi-line-style', { color: 0x00ff00, width: 2 }),
        createSceneElement('pixi-point', { x: 20, y: 20 }),
        createSceneElement('pixi-point', { x: 120, y: 20 }),
        createSceneElement('pixi-point', { x: 70, y: 170 }),
      ),
    ),
  );
  return canvas;
}
