import type { ShapeGenericType, ShapeType } from '../../types/index.js';
import { PointsContext, ShapeStyleContext } from '../../contexts/index.js';
import type { PixiContext } from '../../contexts/index.js';
import { PixiBaseComponent } from '../pixi-base-component.js';

let nextShapeId = 0;

/** Publishes geometry with local style and point contexts. */
export abstract class Shape<
  Props extends ShapeGenericType = ShapeGenericType,
> extends PixiBaseComponent<Partial<Props>> {
  readonly #shapeId = String(++nextShapeId);
  #style?: ShapeStyleContext;
  #points?: PointsContext;

  /** Returns the points contributed by this shape's descendants. */
  protected get points() {
    return this.#points?.points;
  }

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    const canvas = context.rendering.canvas;
    this.#style = new ShapeStyleContext(canvas, () => {
      return this.applyProps();
    });
    this.#points = new PointsContext(canvas, () => {
      return this.applyProps();
    });
    return {
      ...super.contextForChildren(context),
      shapeStyle: this.#style,
      points: this.#points,
    };
  }

  /** Returns the geometry specific to a concrete shape type. */
  protected abstract definition(): ShapeType;

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.incomingContext?.graphics.drawShape({
      ...this.definition(),
      id: this.#shapeId,
      fill: this.#style?.fill,
      line: this.#style?.line,
      holes: this.#style?.holes,
    });
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.graphics.removeShape(this.#shapeId);
    super.disconnectedCallback();
    this.#points = undefined;
    this.#style = undefined;
  }
}
