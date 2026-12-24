import { createSceneElement, spaceTextures, updateProps } from './scene.js';

/** Moves a sprite with progress supplied by the animation context. */
export default function AnimatedProgressExample({ height = 300 } = {}) {
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: -150,
    alignY: 0.5,
  });
  let stop;
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: spaceTextures,
      /** Recalculates the distance traveled using the latest canvas width. */
      onResize({ width }) {
        stop?.();
        stop = canvas.context.animation.animatedProgress(
          10 * Math.max(width, 1),
          (progress) => {
            updateProps(ship, { x: (width + 300) * progress - 150 });
          },
          true,
        );
      },
    },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  return canvas;
}
