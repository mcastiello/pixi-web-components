import { createSceneElement } from './scene.js';
const textures = {
  coin: './static/assets/animation.json',
};
/** Plays the coin animation from a sprite sheet. */
export default function PixiAnimatedSpriteExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { textures: textures },
    createSceneElement('pixi-animated-sprite', {
      frames: 'coin',
      alignX: 0.5,
      playing: true,
      fps: 24,
    }),
  );
  canvas.props = { ...canvas.props, height };
  return canvas;
}
