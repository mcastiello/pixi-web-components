import '@mcastiello/pixi-web-components';

/** Places sprites at different anchors and alignment points. */
export default function PixiSpriteExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite align-y="0.5" x="20">
        <pixi-texture src="./static/assets/spaceship.png"></pixi-texture>
      </pixi-sprite>
      <pixi-sprite
        texture="enemy-ship"
        align-y="0.5"
        align-x="1"
        x="-20"
      ></pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.props = {
    height,
    textures: {
      galaxy: './static/assets/galaxy.png',
      sheet: './static/assets/spritesheet.json',
    },
  };
  return canvas;
}
