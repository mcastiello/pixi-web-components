import ArcExample from '../src/examples/arc-example.js';
import ArcCurveExample from '../src/examples/arc-curve-example.js';
import BezierCurveExample from '../src/examples/bezier-curve-example.js';
import CircleExample from '../src/examples/circle-example.js';
import EllipseExample from '../src/examples/ellipse-example.js';
import FillStyleExample from '../src/examples/fill-style-example.js';
import HolesExample from '../src/examples/holes-example.js';
import LineStyleExample from '../src/examples/line-style-example.js';
import PathExample from '../src/examples/path-example.js';
import DrawPathExample from '../src/examples/draw-path-example.js';
import PolygonExample from '../src/examples/polygon-example.js';
import QuadraticCurveExample from '../src/examples/quadratic-curve-example.js';
import RectangleExample from '../src/examples/rectangle-example.js';
import PixiShapeTextureExample from '../src/examples/pixi-shape-texture-example.js';
import StarExample from '../src/examples/star-example.js';

export default { title: 'Graphics' };

export const Arc = {
  render: () => ArcExample({ height: 250 }),
};

export const ArcCurve = {
  render: () => ArcCurveExample({ height: 200 }),
};

export const BezierCurve = {
  render: () => BezierCurveExample({ height: 250 }),
};

export const Circle = {
  render: () => CircleExample({ height: 250 }),
};

export const Ellipse = {
  render: () => EllipseExample({ height: 250 }),
};

export const FillStyle = {
  render: () => FillStyleExample({ height: 200 }),
};

export const Holes = {
  render: () => HolesExample({ height: 200 }),
};

export const LineStyle = {
  render: () => LineStyleExample({ height: 200 }),
};

export const Path = {
  render: () => PathExample({ height: 200 }),
};

export const DrawPath = {
  render: () => DrawPathExample(),
};

export const Polygon = {
  render: () => PolygonExample({ height: 200 }),
};

export const QuadraticCurve = {
  render: () => QuadraticCurveExample({ height: 250 }),
};

export const Rectangle = {
  render: () => RectangleExample({ height: 250 }),
};

export const PixiShapeTexture = {
  render: () => PixiShapeTextureExample({ height: 200 }),
};

export const Star = {
  render: () => StarExample({ height: 250 }),
};
