import { addToggle, updateProps } from './scene.js';

/** Toggles a mask over the scene. */
export default function PixiMaskExample({ height = 300, enabled = true } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite width="216" height="150" align-x="0.5" align-y="0.5">
        <pixi-texture src="./static/assets/galaxy.png"></pixi-texture>
        <pixi-mask>
          <pixi-texture
            src="./static/assets/pixi-web-components.png"
          ></pixi-texture>
        </pixi-mask>
      </pixi-tiling-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const galaxy = canvas.querySelector('pixi-tiling-sprite');
  const mask = galaxy.querySelector('pixi-mask');
  let tileY = 0;

  mask.props = { enabled };
  canvas.props = {
    height,
    onUpdate() {
      updateProps(galaxy, { tileY: --tileY });
    },
  };
  return addToggle(canvas, 'Toggle Mask', enabled, (enabled) => {
    updateProps(mask, { enabled });
  });
}
