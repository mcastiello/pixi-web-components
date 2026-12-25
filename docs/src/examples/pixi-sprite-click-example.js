import '@mcastiello/pixi-web-components-particles';
import thruster from './thruster.json';
import { assetBaseUrl, spaceTextures, updateProps } from './scene.js';

/** Updates a sprite in response to pointer interaction. */
export default function PixiSpriteClickExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="20" align-y="0.5" interactive button-mode>
        <pixi-particles textures="particle fire"></pixi-particles>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const galaxy = canvas.querySelector('pixi-tiling-sprite');
  const ship = canvas.querySelector('pixi-sprite');
  const engine = ship.querySelector('pixi-particles');
  let tileX = 0;
  let active = false;

  engine.config = thruster;
  engine.remove();
  ship.props = {
    onClick() {
      active = !active;
      if (active) {
        ship.append(engine);
      } else {
        engine.remove();
      }
    },
  };
  canvas.props = {
    height,
    textures: { ...spaceTextures, sheet: assetBaseUrl + 'spritesheet.json' },
    onUpdate() {
      if (active) {
        updateProps(galaxy, { tileX: --tileX });
      }
    },
  };
  return canvas;
}
