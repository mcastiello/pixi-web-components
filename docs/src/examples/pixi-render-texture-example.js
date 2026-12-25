import { spaceTextures, updateProps } from './scene.js';

/** Renders a moving sprite into a reusable texture. */
export default function PixiRenderTextureExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite align-x="0.5" align-y="0.5">
        <pixi-render-texture width="300" height="120">
          <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
        </pixi-render-texture>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const ship = canvas.querySelector('pixi-render-texture pixi-sprite');
  let position = 0;
  canvas.props = {
    height,
    textures: spaceTextures,
    onUpdate() {
      position = (position + 1) % 600;
      updateProps(ship, { x: position - 150 });
    },
  };
  return canvas;
}
