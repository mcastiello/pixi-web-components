import {
  createButton,
  createControls,
  createSceneElement,
  wrapDemo,
} from './scene.js';

/** Draws a path from points added by the user. */
export default function DrawPathExample({ height = 400 } = {}) {
  const canvas = createSceneElement('pixi-canvas', {
    height,
    background: 0xffffff,
  });
  let currentPath;
  canvas.context.pointer.subscribe(({ x, y, over, selected }) => {
    if (!over || !selected) {
      currentPath = undefined;
      return;
    }
    if (!currentPath) {
      currentPath = createSceneElement(
        'pixi-path',
        {},
        createSceneElement('pixi-line-style', { color: 0xff0000, width: 3 }),
      );
      canvas.append(createSceneElement('pixi-graphics', {}, currentPath));
    }
    currentPath.append(createSceneElement('pixi-point', { x, y }));
  });

  const clear = createButton('Clear', () => {
    for (const graphic of canvas.querySelectorAll('pixi-graphics')) {
      graphic.remove();
    }
    currentPath = undefined;
  });
  return wrapDemo(canvas, createControls(clear));
}
