import { GraphicsPath, Point } from 'pixi.js';
import type { Graphics } from 'pixi.js';
import { Shapes } from '../types/index.js';
import type {
  DrawShapeDefinition,
  LineDefinition,
  ShapeType,
} from '../types/index.js';

/** Starts a new subpath if the previous segment did not finish at this point. */
function moveToStart(
  path: GraphicsPath,
  x: number,
  y: number,
  previous?: Point,
) {
  if (!previous || previous.x !== x || previous.y !== y) {
    path.moveTo(x, y);
  }
}

/** Appends a line sequence and returns the endpoint for the next segment. */
function drawLineSequence(
  path: GraphicsPath,
  points?: Point[],
  previous?: Point,
) {
  if (!points || points.length < 2) {
    return previous;
  }

  const [start, ...rest] = points;
  moveToStart(path, start.x, start.y, previous);
  for (const point of rest) {
    path.lineTo(point.x, point.y);
  }
  return points[points.length - 1];
}

/** Appends a curve and returns the endpoint for the next segment. */
function drawCurve(
  path: GraphicsPath,
  definition: ShapeType,
  previous?: Point,
) {
  const [startX, startY, endX, endY, controlX, controlY, secondX, secondY] =
    definition.params;
  moveToStart(path, startX, startY, previous);

  switch (definition.type) {
    case Shapes.BezierCurve:
      path.bezierCurveTo(controlX, controlY, secondX, secondY, endX, endY);
      break;
    case Shapes.ArcCurve:
      // For arcs the seventh parameter is the radius, rather than a second
      // control point.
      path.arcTo(controlX, controlY, endX, endY, secondX);
      break;
    case Shapes.QuadraticCurve:
      path.quadraticCurveTo(controlX, controlY, endX, endY);
      break;
  }

  return new Point(endX, endY);
}

/** Appends a shape and retains the endpoint for connected drawing commands. */
function drawShape(
  definition: ShapeType,
  path: GraphicsPath,
  previous?: Point,
) {
  const { params, points, type } = definition;
  switch (type) {
    case Shapes.Path:
      return drawLineSequence(path, points, previous);
    case Shapes.BezierCurve:
    case Shapes.ArcCurve:
    case Shapes.QuadraticCurve:
      return drawCurve(path, definition, previous);
    case Shapes.Circle: {
      const [x, y, radius] = params;
      path.circle(x, y, radius);
      break;
    }
    case Shapes.Arc: {
      const [x, y, radius, startAngle, endAngle, anticlockwise] = params;
      path.arc(x, y, radius, startAngle, endAngle, Boolean(anticlockwise));
      break;
    }
    case Shapes.Ellipse: {
      const [x, y, halfWidth, halfHeight] = params;
      path.ellipse(x, y, halfWidth, halfHeight);
      break;
    }
    case Shapes.Rect: {
      const [x, y, width, height] = params;
      path.rect(x, y, width, height);
      break;
    }
    case Shapes.Polygon:
      if (points) {
        path.poly(points);
      }
      break;
    case Shapes.RoundedRect: {
      const [x, y, width, height, radius] = params;
      path.roundRect(x, y, width, height, radius);
      break;
    }
    case Shapes.Star: {
      const [x, y, pointCount, radius, innerRadius, rotation] = params;
      path.star(x, y, pointCount, radius, innerRadius, rotation);
      break;
    }
  }
  return previous;
}

const connectedShapes = new Set([
  Shapes.Path,
  Shapes.ArcCurve,
  Shapes.BezierCurve,
  Shapes.QuadraticCurve,
]);

/**
 * Strokes the outer path and any hole outlines using the same width and texture
 * coordinates.
 */
function strokePath(
  graphics: Graphics,
  path: GraphicsPath,
  line: LineDefinition,
  holes?: GraphicsPath,
) {
  const { texture, matrix, native, ...style } = line;
  if (!path.instructions.length || style.width === 0) {
    return;
  }

  graphics.beginPath().path(path);
  if (holes) {
    graphics.path(holes);
  }
  graphics.stroke({
    ...style,
    pixelLine: native,
    ...(texture && { texture, matrix, textureSpace: 'global' }),
  });
}

/** Builds one path for all cutouts and joins adjacent cutout segments. */
function drawHoles(holes?: ShapeType[]) {
  if (!holes?.length) {
    return;
  }

  const path = new GraphicsPath();
  let end: Point | undefined;
  for (const hole of holes) {
    end = drawShape(hole, path, end);
  }
  return path;
}

/** Fills and outlines a self-contained shape, applying its cutouts to the fill. */
function drawPaintedShape(graphics: Graphics, definition: DrawShapeDefinition) {
  const path = new GraphicsPath();
  drawShape(definition, path);
  if (!path.instructions.length) {
    return;
  }

  const { fill, line, holes } = definition;
  const holePath = drawHoles(holes);
  if (fill) {
    const { color, alpha, texture, matrix } = fill;
    graphics
      .beginPath()
      .path(path)
      .fill({
        color,
        alpha,
        ...(texture && { texture, matrix, textureSpace: 'global' }),
      });
    // PixiJS applies a cut to the latest instruction. Cut the fill before
    // drawing the outlines.
    if (holePath) {
      graphics.beginPath().path(holePath).cut();
    }
  }
  if (line) {
    strokePath(graphics, path, line, holePath);
  }
}

/** Rebuilds the Pixi drawing instructions in shape registration order. */
export function updateGraphics(
  graphics: Graphics,
  shapes: ReadonlyMap<string, DrawShapeDefinition>,
) {
  let pendingPath = new GraphicsPath();
  let pendingLine: LineDefinition | undefined;
  let previous: Point | undefined;
  graphics.clear();

  /** Commits the shared stroke and clears state for the next drawing command. */
  const finishPath = () => {
    if (pendingLine) {
      strokePath(graphics, pendingPath, pendingLine);
    }
    pendingPath = new GraphicsPath();
    pendingLine = undefined;
    previous = undefined;
  };

  for (const definition of shapes.values()) {
    const { fill, line, holes } = definition;
    if (connectedShapes.has(definition.type) && !fill && !holes?.length) {
      // Consecutive segments can share the stroke of the first segment.
      if (line) {
        finishPath();
        pendingLine = line;
      }
      previous = drawShape(definition, pendingPath, previous);
    } else {
      finishPath();
      drawPaintedShape(graphics, definition);
    }
  }

  finishPath();
}
