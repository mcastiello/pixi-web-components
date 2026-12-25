import { assetBaseUrl, updateProps } from './scene.js';

/** Moves a ship over two parallax background layers. */
export default function PixiCanvasExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-tiling-sprite texture="stars"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="30" y="150" anchor-y="0.5"></pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const [galaxy, stars] = canvas.querySelectorAll('pixi-tiling-sprite');
  const ship = canvas.querySelector('pixi-sprite');
  let frame = 0;
  let shipY = 150;
  let speed = 0.5;

  canvas.props = {
    height,
    textures: {
      galaxy: assetBaseUrl + 'galaxy.png',
      stars: assetBaseUrl + 'slow-stars.png',
      ship: assetBaseUrl + 'spaceship.png',
    },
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
  };
  return canvas;
}
