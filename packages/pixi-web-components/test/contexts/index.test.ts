import { Container } from 'pixi.js';
import { createCanvasContext } from '../../src/contexts/index.js';
import '../../src/index.js';

test('creates independent root scopes tied to their canvas and native stage', () => {
  const canvas = document.createElement('pixi-canvas');
  const stage = new Container();
  const first = createCanvasContext(canvas, stage);
  const second = createCanvasContext(canvas, stage);

  first.speed.pause();
  expect(first.rendering.stage).toBe(stage);
  expect(first.parent.parent).toBe(stage);
  expect(first.animation.canvas).toBe(canvas);
  expect(second.speed.speed).toBe(1);
});
