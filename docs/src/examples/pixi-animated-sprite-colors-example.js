import { createSceneElement } from './scene.js';
/** Plays a color animation from a sprite sheet. */
export default function PixiAnimatedSpriteColorsExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-animated-sprite',
      { alignX: 0.5, alignY: 0.5, playing: true, fps: 4 },
      createSceneElement('pixi-texture', { src: './static/assets/blue.png' }),
      createSceneElement('pixi-texture', { src: './static/assets/green.png' }),
      createSceneElement('pixi-texture', { src: './static/assets/red.png' }),
      createSceneElement('pixi-texture', { src: './static/assets/yellow.png' }),
    ),
  );
  return canvas;
}
