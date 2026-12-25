import { updateProps } from './scene.js';

/** Scrolls the starfield by changing tile positions. */
export default function PixiTilingSpriteExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite>
        <pixi-texture src="./static/assets/galaxy.png"></pixi-texture>
      </pixi-tiling-sprite>
      <pixi-tiling-sprite>
        <pixi-texture src="./static/assets/slow-stars.png"></pixi-texture>
      </pixi-tiling-sprite>
      <pixi-tiling-sprite tile-scale-y="0.5">
        <pixi-texture src="./static/assets/fast-stars.png"></pixi-texture>
      </pixi-tiling-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const [galaxy, slowStars, fastStars] =
    canvas.querySelectorAll('pixi-tiling-sprite');
  let frame = 0;
  canvas.props = {
    height,
    onUpdate() {
      frame++;
      updateProps(galaxy, { tileX: frame * -0.1 });
      updateProps(slowStars, { tileX: frame * -0.5 });
      updateProps(fastStars, { tileX: frame * -2 });
    },
  };
  return canvas;
}
