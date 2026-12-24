import { Container } from 'pixi.js';
import { RenderingContext } from '../../src/contexts/rendering-context.js';
import '../../src/index.js';

test('invalidates rendering only when dimensions change', () => {
  const canvas = document.createElement('pixi-canvas');
  const scope = new RenderingContext(canvas, new Container());
  expect(scope.consumeInvalidation()).toBe(true);
  expect(scope.consumeInvalidation()).toBe(false);

  scope.resize(320, 180);
  expect(scope.state).toMatchObject({ width: 320, height: 180 });
  expect(scope.consumeInvalidation()).toBe(true);
  scope.resize(320, 180);
  expect(scope.consumeInvalidation()).toBe(false);
});
