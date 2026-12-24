import { SpecialKeys, watchKeyboard } from '@mcastiello/pixi-web-components';
import {
  createSceneElement,
  spaceTextures,
  updateProps,
  wrapDemo,
} from './scene.js';

/** Moves a sprite in response to keyboard input. */
export default function WatchKeyboardExample({ height = 400 } = {}) {
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    alignX: 0.5,
    alignY: 0.5,
  });
  const canvas = createSceneElement(
    'pixi-canvas',
    { height, textures: spaceTextures },
    createSceneElement('pixi-tiling-sprite', { texture: 'galaxy' }),
    ship,
  );
  const keys = [
    SpecialKeys.ArrowUp,
    SpecialKeys.ArrowDown,
    SpecialKeys.ArrowLeft,
    SpecialKeys.ArrowRight,
  ];
  const instruction = document.createElement('p');
  instruction.textContent =
    'Focus the scene, then use the arrow keys to move the ship.';
  let pressed = [];
  let stop;
  let x = 0;
  let y = 0;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Spaceship keyboard controls');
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
  return wrapDemo(canvas, instruction);
}
