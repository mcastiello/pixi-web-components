import { createSceneElement } from './scene.js';
/** Shares a texture between a provider and its scene descendants. */
export default function PixiTextureExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-sprite',
      { alignY: 0.5, alignX: 0.5 },
      createSceneElement('pixi-texture', {
        name: 'ship',
        src: './static/assets/spaceship.png',
      }),
    ),
  );
  return canvas;
}
