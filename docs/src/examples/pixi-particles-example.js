import '@mcastiello/pixi-web-components-particles';
import thruster from './thruster.json';
import { assetBaseUrl, updateProps } from './scene.js';

/** Adds a particle thruster to a moving spaceship. */
export default function PixiParticlesExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="spaceship" x="100" align-y="0.5">
        <pixi-particles textures="particle fire"></pixi-particles>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const galaxy = canvas.querySelector('pixi-tiling-sprite');
  const engine = canvas.querySelector('pixi-particles');
  let tileX = 0;

  engine.config = thruster;
  canvas.props = {
    height,
    textures: {
      galaxy: assetBaseUrl + 'galaxy.png',
      sheet: assetBaseUrl + 'spritesheet.json',
    },
    onUpdate() {
      updateProps(galaxy, { tileX: --tileX });
    },
  };
  return canvas;
}
