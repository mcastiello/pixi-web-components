import { SpecialKeys, watchKeyboard } from '@mcastiello/pixi-web-components';
import { spaceTextures, updateProps } from './scene.js';

/** Moves a sprite in response to keyboard input. */
export default function WatchKeyboardExample({ height = 400 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas tabindex="0" aria-label="Spaceship keyboard controls">
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" align-x="0.5" align-y="0.5"></pixi-sprite>
    </pixi-canvas>
    <p>Focus the scene, then use the arrow keys to move the ship.</p>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const ship = canvas.querySelector('pixi-sprite');
  const keys = [
    SpecialKeys.ArrowUp,
    SpecialKeys.ArrowDown,
    SpecialKeys.ArrowLeft,
    SpecialKeys.ArrowRight,
  ];

  canvas.props = { height, textures: spaceTextures };
  let pressed = [];
  let stop;
  let x = 0;
  let y = 0;
  canvas.addEventListener('focus', () => {
    stop = watchKeyboard(keys, (state) => {
      pressed = state;
    });
  });
  canvas.addEventListener('blur', () => {
    stop?.();
    pressed = [];
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
    }
  });
  canvas.context.animation.animatedEffect(() => {
    const [up, down, left, right] = pressed;
    if (up || down || left || right) {
      x += Number(Boolean(right)) - Number(Boolean(left));
      y += Number(Boolean(down)) - Number(Boolean(up));
      updateProps(ship, { x, y });
    }
  });
  return container;
}
