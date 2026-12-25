import { spaceTextures } from './scene.js';

/** Groups sprites and applies a shared transform. */
export default function PixiContainerExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-container x="50" y="50">
        <pixi-sprite texture="ship"></pixi-sprite>
        <pixi-container x="100" y="100">
          <pixi-sprite texture="ship"></pixi-sprite>
        </pixi-container>
      </pixi-container>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.props = { height, textures: spaceTextures };
  return canvas;
}
