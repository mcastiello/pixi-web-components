import {
  assetBaseUrl,
  createSceneElement,
  updateProps,
  addToggle,
} from './scene.js';

/** Toggles a mask over the scene. */
export default function PixiMaskExample({ height = 300, enabled = true } = {}) {
  const mask = createSceneElement(
    'pixi-mask',
    { enabled },
    createSceneElement('pixi-texture', {
      src: assetBaseUrl + 'pixi-web-components.png',
    }),
  );
  const galaxy = createSceneElement(
    'pixi-tiling-sprite',
    { width: 216, height: 150, alignX: 0.5, alignY: 0.5 },
    createSceneElement('pixi-texture', { src: assetBaseUrl + 'galaxy.png' }),
    mask,
  );
  let tileY = 0;
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      onUpdate: () => {
        return updateProps(galaxy, { tileY: --tileY });
      },
    },
    galaxy,
  );
  return addToggle(canvas, 'Toggle Mask', enabled, (enabled) => {
    return updateProps(mask, { enabled });
  });
}
