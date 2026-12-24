import { createSceneElement } from './scene.js';
const textures = {
  galaxy: './static/assets/galaxy.png',
  ship: './static/assets/spaceship.png',
};
/** Groups the shapes and applies a shared transform. */
export default function PixiContainerExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { textures: textures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    createSceneElement(
      'pixi-container',
      { x: 50, y: 50 },
      createSceneElement('pixi-sprite', { texture: 'ship' }),
      createSceneElement(
        'pixi-container',
        { x: 100, y: 100 },
        createSceneElement('pixi-sprite', { texture: 'ship' }),
      ),
    ),
  );
  canvas.props = { ...canvas.props, height };
  return canvas;
}
