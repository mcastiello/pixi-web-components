import { createSceneElement } from './scene.js';
const textures = {
  stars: './static/assets/slow-stars.png',
};
/** Fills shapes with a shared texture. */
export default function PixiShapeTextureExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height, textures },
    createSceneElement(
      'pixi-graphics',
      {},
      createSceneElement(
        'pixi-rectangle',
        { x: 20, y: 20, width: 100, height: 150 },
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 2 }),
        createSceneElement(
          'pixi-fill-style',
          { alpha: 0.75 },
          createSceneElement('pixi-shape-texture', {
            src: './static/assets/galaxy.png',
          }),
        ),
      ),
      createSceneElement(
        'pixi-ellipse',
        { x: 250, y: 95, width: 100, height: 50 },
        createSceneElement('pixi-line-style', { color: 0xffff00, width: 2 }),
        createSceneElement(
          'pixi-fill-style',
          { color: 0x00ffff },
          createSceneElement('pixi-shape-texture', {
            texture: 'stars',
            scaleX: 0.5,
            scaleY: 0.5,
          }),
        ),
      ),
    ),
  );
  return canvas;
}
