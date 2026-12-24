import { createSceneElement } from './scene.js';
/** Demonstrates arc curve drawing in a Pixi graphics element. */
export default function ArcCurveExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-arc-curve',
        {
          xFrom: 20,
          yFrom: 20,
          xTo: 260,
          yTo: 120,
          controlX: 40,
          controlY: 160,
          radius: 120,
        },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
