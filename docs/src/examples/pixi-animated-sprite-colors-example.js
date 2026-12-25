import '@mcastiello/pixi-web-components';

/** Plays a color animation from individual textures. */
export default function PixiAnimatedSpriteColorsExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-animated-sprite align-x="0.5" align-y="0.5" playing fps="4">
        <pixi-texture src="./static/assets/blue.png"></pixi-texture>
        <pixi-texture src="./static/assets/green.png"></pixi-texture>
        <pixi-texture src="./static/assets/red.png"></pixi-texture>
        <pixi-texture src="./static/assets/yellow.png"></pixi-texture>
      </pixi-animated-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.props = { height };
  return canvas;
}
