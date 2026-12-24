import { createSceneElement } from './scene.js';
const textures = {
  galaxy: './static/assets/galaxy.png',
  sheet: './static/assets/spritesheet.json',
};
/** Places sprites at different anchors and alignment points. */
export default function PixiSpriteExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { textures: textures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    createSceneElement(
      'pixi-sprite',
      { alignY: 0.5, x: 20 },
      createSceneElement('pixi-texture', {
        src: './static/assets/spaceship.png',
      }),
    ),
    createSceneElement('pixi-sprite', {
      texture: 'enemy-ship',
      alignY: 0.5,
      alignX: 1,
      x: -20,
    }),
  );
  canvas.props = { ...canvas.props, height };
  return canvas;
}
