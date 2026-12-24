import {
  Arc,
  ArcCurve,
  BezierCurve,
  Circle,
  Ellipse,
  Path,
  Polygon,
  QuadraticCurve,
  Rectangle,
  Star,
} from './geometry.js';
import { Holes } from './holes.js';
import { Point } from './point.js';
import { ShapeTexture } from './shape-texture.js';
import { FillStyle, LineStyle } from './styles.js';

export {
  Arc,
  ArcCurve,
  BezierCurve,
  Circle,
  Ellipse,
  Path,
  Polygon,
  QuadraticCurve,
  Rectangle,
  Star,
};
export { Holes, Point, ShapeTexture, FillStyle, LineStyle };
export { Shape } from './shape.js';

export const shapeTags = {
  'pixi-arc': Arc,
  'pixi-arc-curve': ArcCurve,
  'pixi-bezier-curve': BezierCurve,
  'pixi-circle': Circle,
  'pixi-ellipse': Ellipse,
  'pixi-path': Path,
  'pixi-polygon': Polygon,
  'pixi-quadratic-curve': QuadraticCurve,
  'pixi-rectangle': Rectangle,
  'pixi-star': Star,
  'pixi-holes': Holes,
  'pixi-point': Point,
  'pixi-shape-texture': ShapeTexture,
  'pixi-fill-style': FillStyle,
  'pixi-line-style': LineStyle,
};
