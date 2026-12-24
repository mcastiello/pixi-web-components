import {
  createButton,
  createControls,
  createSceneElement,
  spaceTextures,
  wrapDemo,
} from './scene.js';

/** Updates a sprite by toggling a CSS class. */
export default function PixiCssExample({ height = 180 } = {}) {
  const style = document.createElement('style');
  style.textContent = `
    .css-demo-ship {
      --pixi-alpha: 1;
      --pixi-rotation: 0;
    }

    .css-demo-ship.is-dimmed {
      --pixi-alpha: 0.4;
      --pixi-rotation: 0.2;
    }
  `;
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    alignX: 0.5,
    alignY: 0.5,
  });
  ship.className = 'css-demo-ship';
  const canvas = createSceneElement(
    'pixi-canvas',
    { height, textures: spaceTextures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  const toggle = createButton('Toggle ship style', () => {
    const dimmed = ship.classList.toggle('is-dimmed');
    toggle.setAttribute('aria-pressed', String(dimmed));
  });
  toggle.setAttribute('aria-pressed', 'false');
  return wrapDemo(canvas, style, createControls(toggle));
}
