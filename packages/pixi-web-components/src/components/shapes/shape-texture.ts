import type { Texture } from 'pixi.js';
import type {
  PixiTextureProps,
  UpdatableTextureType,
} from '../../props/index.js';
import type { TransformType } from '../../types/index.js';
import { getTransformMatrix } from '../../utils/scene.js';
import { PixiTexture } from '../pixi-texture.js';

/** Supplies a transformed texture to a fill or line style. */
export class ShapeTexture extends PixiTexture<
  PixiTextureProps & TransformType & UpdatableTextureType
> {
  #unsubscribe?: () => void;
  #transform = '';

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    super.connectedCallback();
    this.#unsubscribe = this.incomingContext?.texture.subscribe(() => {
      return this.applyProps();
    });
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    super.applyProps();
    const transform = [
      this.value('x', 0),
      this.value('y', 0),
      this.value('pivotX', 0),
      this.value('pivotY', 0),
      this.value('scaleX', 1),
      this.value('scaleY', 1),
      this.value('rotation', 0),
      this.value('skewX', 0),
      this.value('skewY', 0),
    ] as const;
    const signature = transform.join('|');
    if (signature !== this.#transform) {
      this.#transform = signature;
      this.incomingContext?.shapeTexture.setMatrix(
        getTransformMatrix(...transform),
      );
    }
  }

  /** Sends the resolved texture to the enclosing fill or line style. */
  protected publishTexture(texture?: Texture) {
    const context = this.incomingContext;
    if (context) {
      context.shapeTexture.setTexture(
        this.isConnected
          ? (texture ?? context.texture.loadedTexture(this.value('texture')))
          : undefined,
        this,
      );
    }
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#unsubscribe?.();
    this.incomingContext?.shapeTexture.setMatrix(undefined);
    this.incomingContext?.shapeTexture.setTexture(undefined, this);
    this.#transform = '';
    super.disconnectedCallback();
  }
}
