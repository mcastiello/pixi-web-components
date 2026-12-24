import { GraphicsContext } from '../../contexts/index.js';
import type { PixiContext } from '../../contexts/index.js';
import { PixiBaseComponent } from '../pixi-base-component.js';

/** Defines cutouts in the enclosing shape. */
export class Holes extends PixiBaseComponent {
  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    const graphics = new GraphicsContext(context.rendering.canvas, (holes) => {
      context.shapeStyle.setHoles([...holes.values()]);
    });
    return { ...super.contextForChildren(context), graphics };
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.shapeStyle.setHoles(undefined);
    super.disconnectedCallback();
  }
}
