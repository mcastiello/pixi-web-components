import { Container, RenderTexture } from 'pixi.js';
import { ParentContext, RenderingContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import type { PixiRenderTextureProps } from '../props/index.js';
import { PixiBaseComponent } from './pixi-base-component.js';

/** Renders descendant display objects into a reusable offscreen texture. */
export class PixiRenderTexture extends PixiBaseComponent<
  Partial<PixiRenderTextureProps>
> {
  readonly stage = new Container();
  #local?: RenderingContext;
  #parent?: ParentContext;
  #texture?: RenderTexture;

  /** Returns the current native texture, if one is available. */
  get texture() {
    return this.#texture;
  }

  /** Provides the child elements with this element's scoped scene context. */
  protected contextForChildren(context: PixiContext): PixiContext {
    const canvas = context.rendering.canvas;
    this.#local = new RenderingContext(canvas, this.stage, context.rendering);
    this.#parent = new ParentContext(canvas, this.stage);
    return {
      ...super.contextForChildren(context),
      rendering: this.#local,
      parent: this.#parent,
    };
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const width = Math.max(1, this.value('width', 1) ?? 1);
    const height = Math.max(1, this.value('height', 1) ?? 1);
    this.#local?.resize(width, height);
    this.#parent?.measure(this.stage, width, height);
    this.#local?.update();
  }

  /** Renders the offscreen stage and publishes its texture after invalidation. */
  sceneMeasure() {
    const context = this.incomingContext;
    if (
      !context ||
      !this.#local?.renderer ||
      !this.#local.consumeInvalidation()
    ) {
      return;
    }
    const { width, height, renderer } = this.#local;
    if (!this.#texture) {
      this.#texture = RenderTexture.create({ width, height });
    } else if (
      this.#texture.width !== width ||
      this.#texture.height !== height
    ) {
      this.#texture.resize(width, height);
    }
    this.#texture.label = this.value('name') ?? this.id;
    renderer.render({
      container: this.stage,
      target: this.#texture,
      clear: true,
    });
    context.texture.textureUpdate(context, this, this.#texture);
    context.rendering.update();
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    const context = this.incomingContext;
    if (context) {
      context.texture.textureUpdate(context, this);
    }
    this.#texture?.destroy(true);
    this.#texture = undefined;
    this.#local = undefined;
    this.#parent = undefined;
    super.disconnectedCallback();
  }
}

/** Exposes an offscreen canvas scene as a texture. */
export class PixiCanvasTexture extends PixiRenderTexture {}
