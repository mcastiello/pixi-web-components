import { createButton, createControls, spaceTextures } from './scene.js';

/** Updates a sprite by toggling a CSS class. */
export default function PixiCssExample({ height = 180 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite
        class="css-demo-ship"
        texture="ship"
        align-x="0.5"
        align-y="0.5"
      ></pixi-sprite>
    </pixi-canvas>
    <style>
      .css-demo-ship {
        --pixi-alpha: 1;
        --pixi-rotation: 0;
      }

      .css-demo-ship.is-dimmed {
        --pixi-alpha: 0.4;
        --pixi-rotation: 0.2;
      }
    </style>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const ship = canvas.querySelector('pixi-sprite');
  canvas.props = { height, textures: spaceTextures };
  const toggle = createButton('Toggle ship style', () => {
    const dimmed = ship.classList.toggle('is-dimmed');
    toggle.setAttribute('aria-pressed', String(dimmed));
  });
  toggle.setAttribute('aria-pressed', 'false');
  container.append(createControls(toggle));
  return container;
}
