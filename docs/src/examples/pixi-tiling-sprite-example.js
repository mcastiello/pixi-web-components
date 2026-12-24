import { assetBaseUrl, createSceneElement, updateProps } from './scene.js';

/** Scrolls the starfield by changing tile positions. */
export default function PixiTilingSpriteExample({ height = 300 } = {}) {
  const galaxy = createSceneElement(
    'pixi-tiling-sprite',
    {},
    createSceneElement('pixi-texture', { src: assetBaseUrl + 'galaxy.png' }),
  );
  const slowStars = createSceneElement(
    'pixi-tiling-sprite',
    {},
    createSceneElement('pixi-texture', {
      src: assetBaseUrl + 'slow-stars.png',
    }),
  );
  const fastStars = createSceneElement(
    'pixi-tiling-sprite',
    { tileScaleY: 0.5 },
    createSceneElement('pixi-texture', {
      src: assetBaseUrl + 'fast-stars.png',
    }),
  );
  let frame = 0;
  return createSceneElement(
    'pixi-canvas',
    {
      height,
      /** Scrolls each background layer at a different speed. */
      onUpdate() {
        frame++;
        updateProps(galaxy, { tileX: frame * -0.1 });
        updateProps(slowStars, { tileX: frame * -0.5 });
        updateProps(fastStars, { tileX: frame * -2 });
      },
    },
    galaxy,
    slowStars,
    fastStars,
  );
}
