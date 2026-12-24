import { createSceneElement } from './scene.js';
/** Demonstrates quadratic curve drawing in a Pixi graphics element. */
export default function QuadraticCurveExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-quadratic-curve',
        {
          xFrom: 20,
          yFrom: 20,
          xTo: 260,
          yTo: 120,
          controlX: 120,
          controlY: 220,
        },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
