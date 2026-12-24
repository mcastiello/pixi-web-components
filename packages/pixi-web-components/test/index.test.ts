import { PixiCanvas, createCanvasContext, initialiseTags } from '../src';

test('exposes and registers the canvas and its scene context through the package entry point', () => {
  initialiseTags();

  const canvas = document.createElement('pixi-canvas');
  expect(canvas).toBeInstanceOf(PixiCanvas);
  const sceneContext = createCanvasContext(canvas, canvas.stage);
  expect(sceneContext.parent.parent).toBe(canvas.stage);
  expect(sceneContext.rendering.canvas).toBe(canvas);
});
