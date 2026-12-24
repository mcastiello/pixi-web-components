import { createSceneElement } from './scene.js';
const style = {
  fontFamily: 'Courier New',
  fontSize: 40,
  fill: 'white',
  stroke: 'red',
  strokeThickness: 3,
};
/** Displays text with PixiJS text styling. */
export default function PixiTextExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-text',
      { alignX: 0.5, alignY: 0.5, style: style },
      'Hello World!',
    ),
  );
  return canvas;
}
