import { Texture, WebGLRenderer } from 'pixi.js';
import { LineJoin, Shapes } from '../../src';
import { Circle, Shape, shapeTags } from '../../src/components/shapes';

beforeEach(() => {
  jest
    .spyOn(WebGLRenderer.prototype, 'init')
    .mockRejectedValue(new Error('WebGL is unavailable in jsdom'));
});

afterEach(() => {
  document.body.replaceChildren();
  jest.restoreAllMocks();
});

/** Mounts the shapes under a graphics element that owns their drawing definitions. */
function mountDrawing(...children: HTMLElement[]) {
  const canvas = document.createElement('pixi-canvas');
  const graphics = document.createElement('pixi-graphics');
  graphics.append(...children);
  canvas.append(graphics);
  document.body.append(canvas);
  return graphics.context!.graphics;
}

test('shape removes the published definition when disconnected', () => {
  const circle = document.createElement('pixi-circle');
  const graphics = mountDrawing(circle);
  expect(circle).toBeInstanceOf(Shape);
  expect(graphics.shapes.size).toBe(1);

  circle.remove();
  expect(graphics.shapes.size).toBe(0);
});

test('geometry publishes rounded rectangle dimensions and radius', () => {
  const rectangle = document.createElement('pixi-rectangle');
  rectangle.props = { x: 1, y: 2, width: 80, height: 30, borderRadius: 4 };
  const graphics = mountDrawing(rectangle);

  expect([...graphics.shapes.values()]).toEqual([
    expect.objectContaining({
      type: Shapes.RoundedRect,
      params: [1, 2, 80, 30, 4],
    }),
  ]);
});

test('point updates a path with the points in registration order', () => {
  const polygon = document.createElement('pixi-polygon');
  const first = document.createElement('pixi-point');
  const second = document.createElement('pixi-point');
  first.props = { x: 2, y: 4 };
  second.props = { x: 9, y: 1 };
  polygon.append(first, second);
  const graphics = mountDrawing(polygon);

  expect([...graphics.shapes.values()][0].points).toMatchObject([
    { x: 2, y: 4 },
    { x: 9, y: 1 },
  ]);
  first.remove();
  expect([...graphics.shapes.values()][0].points).toMatchObject([
    { x: 9, y: 1 },
  ]);
});

test('holes registers descendant geometry as a cutout rather than an independent drawing', () => {
  const rectangle = document.createElement('pixi-rectangle');
  const holeGroup = document.createElement('pixi-holes');
  const hole = document.createElement('pixi-circle');
  rectangle.props = { x: 0, y: 0, width: 40, height: 30 };
  hole.props = { x: 7, y: 9, radius: 4 };
  holeGroup.append(hole);
  rectangle.append(holeGroup);
  const graphics = mountDrawing(rectangle);

  expect([...graphics.shapes.values()]).toEqual([
    expect.objectContaining({
      type: Shapes.Rect,
      holes: [
        expect.objectContaining({ type: Shapes.Circle, params: [7, 9, 4] }),
      ],
    }),
  ]);
});

test('styles updates fill and stroke independently', () => {
  const circle = document.createElement('pixi-circle');
  const fill = document.createElement('pixi-fill-style');
  const stroke = document.createElement('pixi-line-style');
  fill.props = { color: 0xff0000, alpha: 0.5 };
  stroke.props = { color: 0x0000ff, width: 3, join: LineJoin.Round };
  circle.append(fill, stroke);
  const graphics = mountDrawing(circle);

  expect([...graphics.shapes.values()][0]).toMatchObject({
    fill: { color: 0xff0000, alpha: 0.5 },
    line: { color: 0x0000ff, width: 3, join: LineJoin.Round },
  });
  fill.remove();
  expect([...graphics.shapes.values()][0].fill).toBeUndefined();
  expect([...graphics.shapes.values()][0].line?.width).toBe(3);
});

test('shape-texture supplies the active fill with both a texture and transform', () => {
  const rectangle = document.createElement('pixi-rectangle');
  const fill = document.createElement('pixi-fill-style');
  const texture = document.createElement('pixi-shape-texture');
  texture.props = { texture: Texture.WHITE, x: 5, y: 7 };
  fill.append(texture);
  rectangle.append(fill);
  const graphics = mountDrawing(rectangle);

  expect([...graphics.shapes.values()][0].fill).toMatchObject({
    texture: Texture.WHITE,
    matrix: { tx: 5, ty: 7 },
  });
});

test('the shapes barrel registers its exported circle constructor with the expected tag', () => {
  expect(shapeTags['pixi-circle']).toBe(Circle);
  expect(document.createElement('pixi-circle')).toBeInstanceOf(Circle);
});
