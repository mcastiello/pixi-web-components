import { createSceneElement, spaceTextures, updateProps } from './scene.js';

/** Updates a sprite on the animation context clock. */
export default function AnimatedEffectExample({ height = 300 } = {}) {
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: -150,
    alignY: 0.5,
  });
  const canvas = createSceneElement(
    'pixi-canvas',
    { height, textures: spaceTextures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  let position = 0;
  canvas.context.animation.animatedEffect(() => {
    position = (position + 1) % (canvas.context.rendering.state.width + 300);
    updateProps(ship, { x: position - 150 });
  });
  return canvas;
}
