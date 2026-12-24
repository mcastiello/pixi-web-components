import { createSceneElement, spaceTextures, updateProps } from './scene.js';

/** Renders a moving sprite into a reusable texture. */
export default function PixiRenderTextureExample({ height = 300 } = {}) {
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: -150,
    alignY: 0.5,
  });
  const preview = createSceneElement(
    'pixi-sprite',
    { alignX: 0.5, alignY: 0.5 },
    createSceneElement(
      'pixi-render-texture',
      { width: 300, height: 120 },
      ship,
    ),
  );
  let position = 0;
  return createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: spaceTextures,
      /** Moves the ship inside the render texture. */
      onUpdate() {
        position = (position + 1) % 600;
        updateProps(ship, { x: position - 150 });
      },
    },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    preview,
  );
}
