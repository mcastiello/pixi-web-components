import { createSceneElement } from './scene.js';
/** Demonstrates holes drawing in a Pixi graphics element. */
export default function HolesExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-rectangle',
        { x: 20, y: 20, width: 150, height: 150 },
        createSceneElement('pixi-fill-style', { color: 0x00ff00 }),
        createSceneElement(
          'pixi-holes',
          {},
          createSceneElement('pixi-circle', { x: 50, y: 50, radius: 25 }),
          createSceneElement('pixi-circle', { x: 95, y: 95, radius: 25 }),
          createSceneElement('pixi-circle', { x: 140, y: 140, radius: 25 }),
        ),
      ),
    ),
  );
  return canvas;
}
