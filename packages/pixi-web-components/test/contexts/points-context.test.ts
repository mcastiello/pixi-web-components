import { PointsContext } from '../../src/contexts/points-context.js';
import '../../src/index.js';

test('updates a point in place and preserves the order of remaining points', () => {
  const changed = jest.fn();
  const points = new PointsContext(
    document.createElement('pixi-canvas'),
    changed,
  );
  points.addPoint('start', { x: 0, y: 0 });
  points.addPoint('finish', { x: 10, y: 20 });
  points.addPoint('start', { x: 1, y: 2 });

  expect(
    points.points.map(({ x, y }) => {
      return [x, y];
    }),
  ).toEqual([
    [1, 2],
    [10, 20],
  ]);
  points.addPoint('start', { x: 1, y: 2 });
  expect(changed).toHaveBeenCalledTimes(3);

  points.removePoint('start');
  expect(
    points.points.map(({ x, y }) => {
      return [x, y];
    }),
  ).toEqual([[10, 20]]);
});
