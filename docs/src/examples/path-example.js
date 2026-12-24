import { createSceneElement } from './scene.js';
/** Demonstrates path drawing in a Pixi graphics element. */
export default function PathExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-path',
        {},
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
        createSceneElement('pixi-point', { x: 20, y: 80 }),
        createSceneElement('pixi-point', { x: 70, y: 170 }),
        createSceneElement('pixi-point', { x: 120, y: 20 }),
        createSceneElement('pixi-point', { x: 320, y: 60 }),
      ),
    ),
  );
  return canvas;
}
