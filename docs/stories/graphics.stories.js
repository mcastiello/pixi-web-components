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
  render: () => {
    return ArcExample({ height: 250 });
  },
};

export const ArcCurve = {
  render: () => {
    return ArcCurveExample({ height: 200 });
  },
};

export const BezierCurve = {
  render: () => {
    return BezierCurveExample({ height: 250 });
  },
};

export const Circle = {
  render: () => {
    return CircleExample({ height: 250 });
  },
};

export const Ellipse = {
  render: () => {
    return EllipseExample({ height: 250 });
  },
};

export const FillStyle = {
  render: () => {
    return FillStyleExample({ height: 200 });
  },
};

export const Holes = {
  render: () => {
    return HolesExample({ height: 200 });
  },
};

export const LineStyle = {
  render: () => {
    return LineStyleExample({ height: 200 });
  },
};

export const Path = {
  render: () => {
    return PathExample({ height: 200 });
  },
};

export const DrawPath = {
  render: () => {
    return DrawPathExample();
  },
};

export const Polygon = {
  render: () => {
    return PolygonExample({ height: 200 });
  },
};

export const QuadraticCurve = {
  render: () => {
    return QuadraticCurveExample({ height: 250 });
  },
};

export const Rectangle = {
  render: () => {
    return RectangleExample({ height: 250 });
  },
};

export const PixiShapeTexture = {
  render: () => {
    return PixiShapeTextureExample({ height: 200 });
  },
};

export const Star = {
  render: () => {
    return StarExample({ height: 250 });
  },
};
