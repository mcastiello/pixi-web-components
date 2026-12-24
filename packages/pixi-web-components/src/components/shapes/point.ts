import type { PointProps } from '../../types/index.js';
import { PixiBaseComponent } from '../pixi-base-component.js';

let nextId = 0;

/** Supplies one point to a path or polygon. */
export class Point extends PixiBaseComponent<Partial<PointProps>> {
  #id = String(++nextId);

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.incomingContext?.points.addPoint(this.#id, {
      x: this.value('x', 0) ?? 0,
      y: this.value('y', 0) ?? 0,
    });
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.incomingContext?.points.removePoint(this.#id);
    super.disconnectedCallback();
  }
}
