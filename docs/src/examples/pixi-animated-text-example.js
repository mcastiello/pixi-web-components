import { createSceneElement } from './scene.js';
const style = {
  fontFamily: 'Courier New',
  fontSize: 44,
  fill: 'white',
  stroke: 'red',
  strokeThickness: 3,
};
const asciiAnimation = [
  '--------',
  '>------<',
  '->----<-',
  '-->--<--',
  '---><---',
  '---<>---',
  '--<-->--',
  '-<---->-',
  '<------>',
];
/** Animates a sequence of text textures containing ASCII art. */
export default function PixiAnimatedTextExample({ height = 300 } = {}) {
  const canvas = createSceneElement(
    'pixi-canvas',
    { height },
    createSceneElement(
      'pixi-animated-sprite',
      { alignX: 0.5, alignY: 0.5, playing: true, fps: 10 },
      asciiAnimation.map((text) => {
        return createSceneElement('pixi-text', { style: style }, text);
      }),
    ),
  );
  return canvas;
}
