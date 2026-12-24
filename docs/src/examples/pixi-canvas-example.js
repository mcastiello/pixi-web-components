import { assetBaseUrl, createSceneElement, updateProps } from './scene.js';

/** Moves a ship over two parallax background layers. */
export default function PixiCanvasExample({ height = 300 } = {}) {
  const textures = {
    galaxy: assetBaseUrl + 'galaxy.png',
    stars: assetBaseUrl + 'slow-stars.png',
    ship: assetBaseUrl + 'spaceship.png',
  };
  const galaxy = createSceneElement('pixi-tiling-sprite', {
    texture: 'galaxy',
  });
  const stars = createSceneElement('pixi-tiling-sprite', { texture: 'stars' });
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: 30,
    y: 150,
    anchorY: 0.5,
  });
  let frame = 0;
  let shipY = 150;
  let speed = 0.5;

  return createSceneElement(
    'pixi-canvas',
    {
      height,
      textures,
      /** Scrolls the backgrounds and moves the ship between its bounds. */
      onUpdate() {
        frame++;
        if (shipY <= 60 || shipY >= 240) {
          speed *= -1;
        }
        shipY += speed;
        updateProps(galaxy, { tileX: frame * -0.1 });
        updateProps(stars, { tileX: frame * -0.5 });
        updateProps(ship, { y: shipY });
      },
    },
    galaxy,
    stars,
    ship,
  );
}
