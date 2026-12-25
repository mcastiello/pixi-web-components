import { spaceTextures, updateProps } from './scene.js';

/** Updates a sprite on the animation context clock. */
export default function AnimatedEffectExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
    </pixi-canvas>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const ship = canvas.querySelector('pixi-sprite');

  canvas.props = { height, textures: spaceTextures };
  let position = 0;
  canvas.context.animation.animatedEffect(() => {
    position = (position + 1) % (canvas.context.rendering.state.width + 300);
    updateProps(ship, { x: position - 150 });
  });
  return container;
}
