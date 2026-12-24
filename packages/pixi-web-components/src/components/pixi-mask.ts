import { Sprite, Texture } from 'pixi.js';
import type { Container } from 'pixi.js';
import { ParentContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import type { PixiMaskProps } from '../props/index.js';
import { getRelativePosition } from '../utils/scene.js';
import { PixiBaseComponent } from './pixi-base-component.js';

/** Masks a parent display object with a texture or shapes. */
export class PixiMask extends PixiBaseComponent<PixiMaskProps> {
  readonly element = new Sprite();
  #parent?: ParentContext;
  #masked?: Container;
  #unsubscribe?: () => void;

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    this.#parent = new ParentContext(context.rendering.canvas, this.element);
    return { ...super.contextForChildren(context), parent: this.#parent };
  }

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    super.connectedCallback();
    this.#unsubscribe = this.incomingContext?.texture.subscribe(() => {
      return this.applyProps();
    });
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#unsubscribe?.();
    this.#detach();
    super.disconnectedCallback();
    this.#parent = undefined;
  }

  /** Removes the active mask and only clears a parent mask owned by this element. */
  #detach() {
    if (this.#masked?.mask === this.element) {
      this.#masked.mask = null;
    }
    this.element.removeFromParent();
    this.#masked = undefined;
    this.incomingContext?.rendering.update();
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const context = this.incomingContext;
    if (!context) {
      return;
    }
    this.element.texture =
      context.texture.loadedTexture(this.value('texture')) ?? Texture.EMPTY;
    const parent = context.parent.parent;
    const enabled = this.value('enabled', true);
    if (!enabled || parent !== this.#masked) {
      this.#detach();
    }
    if (enabled && !parent.destroyed && this.#masked !== parent) {
      parent.allowChildren = true;
      parent.addChild(this.element);
      parent.mask = this.element;
      this.#masked = parent;
    }
    context.rendering.update();
  }

  /** Synchronizes the element with the measured scene geometry. */
  sceneMeasure() {
    if (this.#masked) {
      const [left, top] = getRelativePosition(this.#masked);
      this.element.anchor.set(-left, -top);
    }
    this.#parent?.measure(
      this.element,
      this.element.width,
      this.element.height,
    );
  }
}
