import { Shapes } from '../../types/index.js';
import type {
  ArcCurveType,
  ArcType,
  BezierCurveType,
  CircleType,
  EllipseType,
  QuadraticCurveType,
  RectangleType,
  ShapeType,
  StarType,
} from '../../types/index.js';
import { Shape } from './shape.js';

/** Draws a rectangle with optional rounded corners. */
export class Rectangle extends Shape<RectangleType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    const radius = this.value('borderRadius');
    return {
      type: radius ? Shapes.RoundedRect : Shapes.Rect,
      params: [
        this.value('x') ?? 0,
        this.value('y') ?? 0,
        this.value('width') ?? 0,
        this.value('height') ?? 0,
        radius ?? 0,
      ],
    };
  }
}

/** Draws a circle from its center and radius. */
export class Circle extends Shape<CircleType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.Circle,
      params: [
        this.value('x') ?? 0,
        this.value('y') ?? 0,
        this.value('radius') ?? 0,
      ],
    };
  }
}

/** Draws an ellipse from its center and radii. */
export class Ellipse extends Shape<EllipseType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.Ellipse,
      params: [
        this.value('x') ?? 0,
        this.value('y') ?? 0,
        this.value('width') ?? 0,
        this.value('height') ?? 0,
      ],
    };
  }
}

/** Draws a star with configurable inner and outer radii. */
export class Star extends Shape<StarType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    const radius = this.value('radius') ?? 0;
    return {
      type: Shapes.Star,
      params: [
        this.value('x') ?? 0,
        this.value('y') ?? 0,
        this.value('points') ?? 5,
        radius,
        this.value('innerRadius') ?? radius / 2,
        this.value('rotation') ?? 0,
      ],
    };
  }
}

/** Draws a circular arc. */
export class Arc extends Shape<ArcType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.Arc,
      params: [
        this.value('x') ?? 0,
        this.value('y') ?? 0,
        this.value('radius') ?? 0,
        this.value('startAngle') ?? 0,
        this.value('endAngle') ?? 0,
        Number(this.value('anticlockwise') ?? false),
      ],
    };
  }
}

/** Adds a quadratic curve with one control point. */
export class QuadraticCurve extends Shape<QuadraticCurveType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.QuadraticCurve,
      params: [
        this.value('xFrom') ?? 0,
        this.value('yFrom') ?? 0,
        this.value('xTo') ?? 0,
        this.value('yTo') ?? 0,
        this.value('controlX') ?? 0,
        this.value('controlY') ?? 0,
      ],
    };
  }
}

/** Adds a cubic Bezier curve with two control points. */
export class BezierCurve extends Shape<BezierCurveType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.BezierCurve,
      params: [
        this.value('xFrom') ?? 0,
        this.value('yFrom') ?? 0,
        this.value('xTo') ?? 0,
        this.value('yTo') ?? 0,
        this.value('controlX') ?? 0,
        this.value('controlY') ?? 0,
        this.value('controlX2') ?? 0,
        this.value('controlY2') ?? 0,
      ],
    };
  }
}

/** Adds an arc through a pair of tangent points. */
export class ArcCurve extends Shape<ArcCurveType> {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return {
      type: Shapes.ArcCurve,
      params: [
        this.value('xFrom') ?? 0,
        this.value('yFrom') ?? 0,
        this.value('xTo') ?? 0,
        this.value('yTo') ?? 0,
        this.value('controlX') ?? 0,
        this.value('controlY') ?? 0,
        this.value('radius') ?? 0,
      ],
    };
  }
}

/** Draws a path through declared points. */
export class Path extends Shape {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return { type: Shapes.Path, params: [], points: this.points };
  }
}

/** Draws a closed polygon through declared points. */
export class Polygon extends Shape {
  /** Reads the geometry declared by this element. */
  protected definition(): ShapeType {
    return { type: Shapes.Polygon, params: [], points: this.points };
  }
}
