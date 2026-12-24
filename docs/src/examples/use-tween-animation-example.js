import { createTweenAnimation } from '@mcastiello/pixi-web-components-tween';
import { createSceneElement, spaceTextures, updateProps } from './scene.js';

/** Moves a sprite using a tween created in JavaScript. */
export default function TweenAnimationExample({ height = 300 } = {}) {
  let tween;
  let unsubscribe;
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: -150,
    alignY: 0.5,
  });
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: spaceTextures,
      /** Recalculates the distance traveled using the latest canvas width. */
      onResize({ width }) {
        unsubscribe?.();
        tween?.disconnect();
        tween = createTweenAnimation(canvas, -150, width + 150, 5000);
        unsubscribe = tween.subscribe((x) => {
          return updateProps(ship, { x });
        });
        tween.controls.loop();
      },
    },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  return canvas;
}
