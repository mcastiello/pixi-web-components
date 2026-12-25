import '@mcastiello/pixi-web-components';

/** Plays the coin animation from a sprite sheet. */
export default function PixiAnimatedSpriteExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-animated-sprite
        frames="coin"
        align-x="0.5"
        playing
        fps="24"
      ></pixi-animated-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.props = {
    height,
    textures: { coin: './static/assets/animation.json' },
  };
  return canvas;
}
