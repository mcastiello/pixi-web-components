import { LineCap } from '@mcastiello/pixi-web-components';
import { createSceneElement } from './scene.js';
/** Demonstrates line style drawing in a Pixi graphics element. */
export default function LineStyleExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-star',
        { x: 100, y: 95, radius: 80 },
        createSceneElement('pixi-line-style', {
          color: 0xffff00,
          alpha: 0.75,
          width: 10,
          alignment: 0.5,
          cap: LineCap.Round,
        }),
      ),
    ),
  );
  return canvas;
}
