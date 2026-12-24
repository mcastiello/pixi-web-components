import { createSceneElement } from './scene.js';
/** Demonstrates bezier curve drawing in a Pixi graphics element. */
export default function BezierCurveExample({ height = 300 } = {}) {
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
          xTo: 260,
          yTo: 120,
          controlX: 120,
          controlY: 220,
          controlX2: 260,
          controlY2: 120,
        },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
