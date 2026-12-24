import { ShapeStyleContext } from '../../src/contexts/shape-style-context.js';
import '../../src/index.js';

test('preserves the fill when setting and clearing the stroke', () => {
  const changed = jest.fn();
  const style = new ShapeStyleContext(
    document.createElement('pixi-canvas'),
    changed,
  );
  const fill = { color: 0xff0000 };
  style.setFillStyle(fill);
  style.setLineStyle({ width: 2 });
  style.setLineStyle();

  expect(style.fill).toEqual(fill);
  expect(style.line).toBeUndefined();
  expect(changed).toHaveBeenCalledTimes(3);
});
