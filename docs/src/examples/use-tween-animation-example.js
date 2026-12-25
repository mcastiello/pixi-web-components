import { createTweenAnimation } from '@mcastiello/pixi-web-components-tween';
import { spaceTextures, updateProps } from './scene.js';

/** Moves a sprite using a tween created in JavaScript. */
export default function TweenAnimationExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
    </pixi-canvas>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const ship = canvas.querySelector('pixi-sprite');
  let tween;
  let unsubscribe;
  canvas.props = {
    height,
    textures: spaceTextures,
    /** Recalculates the distance traveled using the latest canvas width. */
    onResize({ width }) {
      unsubscribe?.();
      tween?.disconnect();
      tween = createTweenAnimation(canvas, -150, width + 150, 5000);
      unsubscribe = tween.subscribe((x) => {
        updateProps(ship, { x });
      });
      tween.controls.loop();
    },
  };
  return container;
}
