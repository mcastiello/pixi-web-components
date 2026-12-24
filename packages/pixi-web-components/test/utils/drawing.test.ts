import { Graphics } from 'pixi.js';
import { updateGraphics } from '../../src/utils/drawing.js';
import { Shapes } from '../../src/types/index.js';

test('rebuilds the native geometry and clears previous drawing instructions', () => {
  const graphics = new Graphics();
  const rectangle = {
    id: 'panel',
    type: Shapes.Rect,
    params: [2, 4, 20, 10],
    fill: { color: 0xff0000 },
  };
  updateGraphics(graphics, new Map([['panel', rectangle]]));

  const { x, y, width, height } = graphics.getLocalBounds();
  expect({ x, y, width, height }).toEqual({
    x: 2,
    y: 4,
    width: 20,
    height: 10,
  });

  updateGraphics(graphics, new Map());
  expect(graphics.context.instructions).toEqual([]);
});
