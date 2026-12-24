import { createSceneElement } from './scene.js';
const textures = {
  stars: './static/assets/slow-stars.png',
};
/** Combines shapes, paths, fill styles, and outlines. */
export default function PixiGraphicsExample({ height = 300 } = {}) {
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
      createSceneElement(
        'pixi-star',
        { x: 100, y: 280, radius: 80 },
        createSceneElement('pixi-line-style', { color: 0xffffff, width: 5 }),
        createSceneElement('pixi-fill-style', { color: 0xffff00 }),
      ),
      createSceneElement(
        'pixi-polygon',
        {},
        createSceneElement('pixi-line-style', { color: 0x00ff00, width: 2 }),
        createSceneElement('pixi-point', { x: 200, y: 200 }),
        createSceneElement('pixi-point', { x: 300, y: 200 }),
        createSceneElement('pixi-point', { x: 250, y: 350 }),
      ),
      createSceneElement(
        'pixi-rectangle',
        { x: 100, y: 400, width: 150, height: 150 },
        createSceneElement('pixi-fill-style', { color: 0x00ff00 }),
        createSceneElement(
          'pixi-holes',
          {},
          createSceneElement('pixi-circle', { x: 130, y: 430, radius: 25 }),
          createSceneElement('pixi-circle', { x: 175, y: 475, radius: 25 }),
          createSceneElement('pixi-circle', { x: 220, y: 520, radius: 25 }),
        ),
      ),
    ),
  );
  return canvas;
}
