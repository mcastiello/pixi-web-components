import { Graphics } from 'pixi.js';
import { GraphicsContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import type { PixiGraphicsProps } from '../props/index.js';
import { BlendModes } from '../types/index.js';
import { updateGraphics } from '../utils/drawing.js';
import { updateGraphicsProps } from '../utils/properties.js';
import { PixiDisplayObject } from './pixi-display-object.js';

/** Draws the shapes and styles declared by its descendant elements. */
export class PixiGraphics extends PixiDisplayObject<
  Graphics,
  PixiGraphicsProps
> {
  /** Creates the native graphics object that draws descendant shapes. */
  constructor() {
    super(new Graphics());
  }

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    return {
      ...super.contextForChildren(context),
      graphics: new GraphicsContext(context.rendering.canvas, (shapes) => {
        updateGraphics(this.element, shapes);
        context.rendering.update();
      }),
    };
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    super.applyProps();
    updateGraphicsProps(this.element, {
      blendMode: this.value('blendMode', BlendModes.Normal),
      tint: this.value('tint', 0xffffff),
    });
  }
}
