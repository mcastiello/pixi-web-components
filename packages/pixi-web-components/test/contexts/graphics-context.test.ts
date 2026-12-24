import { GraphicsContext } from '../../src/contexts/graphics-context.js';
import { Shapes } from '../../src/types/index.js';
import '../../src/index.js';

test('notifies the graphics owner when a shape is added or removed', () => {
  const redraw = jest.fn();
  const graphics = new GraphicsContext(
    document.createElement('pixi-canvas'),
    redraw,
  );
  const circle = { id: 'wheel', type: Shapes.Circle, params: [0, 0, 10] };

  graphics.drawShape(circle);
  expect(redraw).toHaveBeenLastCalledWith(new Map([['wheel', circle]]));

  graphics.removeShape('missing');
  graphics.removeShape('wheel');
  expect(redraw).toHaveBeenCalledTimes(2);
  expect(redraw).toHaveBeenLastCalledWith(new Map());
});
