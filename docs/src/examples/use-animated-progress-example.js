import { spaceTextures, updateProps } from './scene.js';

/** Starts a looping animation and adjusts its duration on canvas resize. */
export function configureAnimatedProgress(canvas, height) {
  const ship = canvas.querySelector('pixi-sprite');
  let unsubscribe;
  canvas.props = {
    height,
    textures: spaceTextures,
    onResize({ width }) {
      unsubscribe?.();
      unsubscribe = canvas.context.animation.animatedProgress(
        10 * Math.max(width, 1),
        (progress) => {
          updateProps(ship, { x: (width + 300) * progress - 150 });
        },
        true,
      );
    },
  };
}

/** Moves a sprite with progress supplied by the animation context. */
export default function AnimatedProgressExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
    </pixi-canvas>
  `;
  configureAnimatedProgress(container.querySelector('pixi-canvas'), height);
  return container;
}
