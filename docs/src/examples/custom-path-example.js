import { createSceneElement } from './scene.js';
/** Draws a custom path from points supplied in JavaScript. */
export default function CustomPathExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-bezier-curve',
        {
          xFrom: 20,
          yFrom: 20,
          xTo: 130,
          yTo: 60,
          controlX: 60,
          controlY: 110,
          controlX2: 130,
          controlY2: 60,
        },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 5 }),
      ),
      createSceneElement(
        'pixi-path',
        {},
        createSceneElement('pixi-point', { x: 130, y: 60 }),
        createSceneElement('pixi-point', { x: 200, y: 170 }),
        createSceneElement('pixi-point', { x: 210, y: 40 }),
        createSceneElement('pixi-point', { x: 80, y: 20 }),
      ),
    ),
  );
  return canvas;
}
