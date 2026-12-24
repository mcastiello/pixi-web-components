import { Matrix, Texture } from 'pixi.js';
import { ShapeTextureContext } from '../../src/contexts/shape-texture-context.js';
import '../../src/index.js';

test('retains the current texture when an older contributor disconnects', () => {
  const changed = jest.fn();
  const style = new ShapeTextureContext(
    document.createElement('pixi-canvas'),
    changed,
  );
  const first = {};
  const second = {};
  const matrix = new Matrix();
  style.setMatrix(matrix);
  style.setTexture(Texture.WHITE, first);
  style.setTexture(Texture.EMPTY, second);

  style.setTexture(undefined, first);
  expect(style.texture).toBe(Texture.EMPTY);
  expect(changed).toHaveBeenCalledTimes(3);

  style.setTexture(undefined, second);
  expect(style.texture).toBeUndefined();
  expect(style.matrix).toBe(matrix);
});
