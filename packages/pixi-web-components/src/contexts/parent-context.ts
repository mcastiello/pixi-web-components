import { Matrix } from 'pixi.js';
import type { Container, Filter } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import { Events } from '../types/index.js';
import type {
  EventListener,
  GenericType,
  ParentContextType,
} from '../types/index.js';
import type { SpritePropsType } from '../props/index.js';
import { StoreContext } from './store-context.js';
import { getRelativePosition } from '../utils/scene.js';
import { attachPixiFilter } from '../utils/properties.js';

/** Exposes the enclosing Pixi container and its measured geometry to descendants. */
export class ParentContext extends StoreContext<ParentContextType<Container>> {
  readonly #matrix = new Matrix();

  /** Creates a scope for a container before its first measurement. */
  constructor(canvas: PixiCanvas, parent: Container) {
    super(canvas, { parent, width: 0, height: 0, x: 0, y: 0, left: 0, top: 0 });
  }

  /** Returns the native parent container. */
  get parent() {
    return this.state.parent;
  }
  /** Returns the measured parent width. */
  get width() {
    return this.state.width;
  }
  /** Returns the measured parent height. */
  get height() {
    return this.state.height;
  }
  /** Returns the measured scene-space horizontal translation. */
  get x() {
    return this.state.x;
  }
  /** Returns the measured scene-space vertical translation. */
  get y() {
    return this.state.y;
  }
  /** Returns the horizontal offset from the native parent anchor. */
  get left() {
    return this.state.left;
  }
  /** Returns the vertical offset from the native parent anchor. */
  get top() {
    return this.state.top;
  }
  /** Returns the six entries of the last measured world transform. */
  get transform() {
    return this.state.transform;
  }

  /**
   * Publishes the parent's dimensions, anchor offsets, and world transform when
   * they change.
   */
  measure(parent: Container, width: number, height: number) {
    const { a, b, c, d, tx, ty } = parent.getGlobalTransform(this.#matrix);
    const transform = [a, b, c, d, tx, ty];
    const [left, top] = getRelativePosition(parent);
    const base = this.state;
    const xOffset = left * width;
    const yOffset = top * height;
    if (
      parent !== base.parent ||
      width !== base.width ||
      height !== base.height ||
      xOffset !== base.left ||
      yOffset !== base.top ||
      transform.some((value, index) => {
        return value !== base.transform?.[index];
      })
    ) {
      this.replace({
        parent,
        width,
        height,
        x: tx,
        y: ty,
        left: xOffset,
        top: yOffset,
        transform,
      });
    }
  }

  /**
   * Attaches a scene object and returns cleanup for the attachment and event
   * listeners.
   */
  sceneElement<T extends Container>(
    item: T,
    destroyOnDetach = false,
    onAdded?: EventListener,
    onRemoved?: EventListener,
  ) {
    const parent = this.parent;
    const attachedHere = item.parent !== parent;
    // Wrap callbacks so cleanup removes only the listeners installed here.
    const added = (parent: Container) => {
      return onAdded?.(parent);
    };
    const removed = (parent: Container) => {
      return onRemoved?.(parent);
    };
    if (onAdded) {
      item.on(Events.Added, added);
    }
    if (onRemoved) {
      item.on(Events.Removed, removed);
    }
    if (attachedHere) {
      parent.allowChildren = true;
      parent.addChild(item);
    }
    this.canvas.context?.rendering.update();
    let active = true;
    return () => {
      if (!active) {
        return;
      }
      active = false;
      if (attachedHere && item.parent === parent) {
        parent.removeChild(item);
      }
      if (onAdded) {
        item.off(Events.Added, added);
      }
      if (onRemoved) {
        item.off(Events.Removed, removed);
      }
      if (destroyOnDetach && !item.destroyed) {
        item.destroy();
      }
      this.canvas.context?.rendering.update();
    };
  }

  /** Attaches a native filter to the parent and returns a function to release it. */
  filter(filter: Filter) {
    const parent = this.parent;
    return attachPixiFilter(parent, filter, () => {
      return this.canvas.context?.rendering.update();
    });
  }

  /** Positions and anchors a sprite relative to the measured parent dimensions. */
  alignedPosition(
    item: Container & { anchor: { x: number; y: number } },
    props: GenericType & SpritePropsType,
  ) {
    const { x = 0, y = 0, alignX, alignY } = props;
    item.x = this.width * (alignX ?? 0) + x;
    item.y = this.height * (alignY ?? 0) + y;
    item.anchor.x = alignX ?? props.anchorX ?? 0;
    item.anchor.y = alignY ?? props.anchorY ?? 0;
    this.canvas.context?.rendering.update();
  }
}
