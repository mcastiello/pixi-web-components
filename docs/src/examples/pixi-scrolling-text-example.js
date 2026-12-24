import { createSceneElement, updateProps } from './scene.js';

/** Scrolls text across the canvas. */
export default function PixiScrollingTextExample({ height = 100 } = {}) {
  const style = {
    fontFamily: 'Courier New',
    fontSize: 44,
    fill: 'white',
    stroke: 'red',
    strokeThickness: 3,
  };
  const headline = createSceneElement(
    'pixi-text',
    { style },
    'Hello World!   ',
  );
  const strip = createSceneElement(
    'pixi-tiling-sprite',
    { alignX: 0.5, alignY: 0.5, width: 320, height: 50 },
    headline,
  );
  let tileX = 0;
  return createSceneElement(
    'pixi-canvas',
    {
      height,
      onUpdate: () => {
        return updateProps(strip, { tileX: --tileX });
      },
    },
    strip,
  );
}
