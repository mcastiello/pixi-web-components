import { createSceneElement } from './scene.js';
/** Demonstrates arc drawing in a Pixi graphics element. */
export default function ArcExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-arc',
        {
          x: 110,
          y: 110,
          radius: 100,
          startAngle: Math.PI / 4,
          endAngle: 2 * Math.PI,
        },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 10 }),
      ),
    ),
  );
  return canvas;
}
