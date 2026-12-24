import { ShapeTextureContext } from '../../contexts/index.js';
import type { PixiContext } from '../../contexts/index.js';
import type { FillStyleType, LineStyleType } from '../../types/index.js';
import { LineCap, LineJoin } from '../../types/index.js';
import { PixiBaseComponent } from '../pixi-base-component.js';

/** Provides a local texture context for a shape style. */
abstract class ShapeStyle<
  Props extends FillStyleType,
> extends PixiBaseComponent<Props> {
  protected textureStyle?: ShapeTextureContext;

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    this.textureStyle = new ShapeTextureContext(
      context.rendering.canvas,
      () => {
        return this.applyProps();
      },
    );
    return {
      ...super.contextForChildren(context),
      shapeTexture: this.textureStyle,
    };
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.textureStyle = undefined;
    super.disconnectedCallback();
  }
}

/** Sets the fill color, opacity, or texture of a shape. */
export class FillStyle extends ShapeStyle<FillStyleType> {
  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.incomingContext?.shapeStyle.setFillStyle({
      alpha: this.value('alpha', 1),
      color: this.value('color', 0),
      texture: this.textureStyle?.texture,
      matrix: this.textureStyle?.matrix,
    });
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.shapeStyle.setFillStyle(undefined);
    super.disconnectedCallback();
  }
}

/** Sets the stroke color, width, joins, and texture of a shape. */
export class LineStyle extends ShapeStyle<LineStyleType> {
  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.incomingContext?.shapeStyle.setLineStyle({
      alpha: this.value('alpha', 1),
      color: this.value('color', 0),
      alignment: this.value('alignment', 0.5),
      width: this.value('width', 1),
      cap: this.value('cap', LineCap.Butt),
      join: this.value('join', LineJoin.Miter),
      miterLimit: this.value('miterLimit', 10),
      native: this.value('native', false),
      texture: this.textureStyle?.texture,
      matrix: this.textureStyle?.matrix,
    });
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.shapeStyle.setLineStyle(undefined);
    super.disconnectedCallback();
  }
}
