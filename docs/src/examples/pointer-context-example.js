import { createSceneElement, spaceTextures, updateProps } from './scene.js';

/** Displays canvas-relative pointer coordinates. */
export default function PointerContextExample({ height = 300 } = {}) {
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    anchorX: 0.5,
    anchorY: 0.5,
    alignX: 0.5,
    alignY: 0.5,
  });
  const canvas = createSceneElement(
    'pixi-canvas',
    { height, textures: spaceTextures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  canvas.context.pointer.subscribe(({ x, y, over }) => {
    updateProps(ship, {
      x: over ? x : 0,
      y: over ? y : 0,
      alignX: over ? undefined : 0.5,
      alignY: over ? undefined : 0.5,
    });
  });
  return canvas;
}
