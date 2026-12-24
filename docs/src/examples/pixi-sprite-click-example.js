import '@mcastiello/pixi-web-components-particles';
import thruster from './thruster.json';
import {
  assetBaseUrl,
  createSceneElement,
  spaceTextures,
  updateProps,
} from './scene.js';

/** Updates a sprite in response to pointer interaction. */
export default function PixiSpriteClickExample({ height = 300 } = {}) {
  let tileX = 0;
  let active = false;
  const galaxy = createSceneElement('pixi-tiling-sprite', {
    texture: 'galaxy',
  });
  const engine = createSceneElement('pixi-particles', {
    textures: 'particle fire',
    config: thruster,
  });
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: 20,
    alignY: 0.5,
    interactive: true,
    buttonMode: true,
    onClick: () => {
      active = !active;
      if (active) {
        ship.append(engine);
      } else {
        engine.remove();
      }
    },
  });
  return createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: { ...spaceTextures, sheet: assetBaseUrl + 'spritesheet.json' },
      onUpdate: () => {
        if (active) {
          updateProps(galaxy, { tileX: --tileX });
        }
      },
    },
    galaxy,
    ship,
  );
}
