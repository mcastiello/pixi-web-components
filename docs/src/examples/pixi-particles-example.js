import '@mcastiello/pixi-web-components-particles';
import thruster from './thruster.json';
import { assetBaseUrl, createSceneElement, updateProps } from './scene.js';

/** Adds a particle thruster to a moving spaceship. */
export default function PixiParticlesExample({ height = 300 } = {}) {
  const galaxy = createSceneElement('pixi-tiling-sprite', {
    texture: 'galaxy',
  });
  const ship = createSceneElement(
    'pixi-sprite',
    { texture: 'spaceship', x: 100, alignY: 0.5 },
    createSceneElement('pixi-particles', {
      textures: 'particle fire',
      config: thruster,
    }),
  );
  let tileX = 0;
  return createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: {
        galaxy: assetBaseUrl + 'galaxy.png',
        sheet: assetBaseUrl + 'spritesheet.json',
      },
      onUpdate: () => {
        return updateProps(galaxy, { tileX: --tileX });
      },
    },
    galaxy,
    ship,
  );
}
