import { Sprite, Texture } from 'pixi.js';
import type { PixiSpriteProps } from '../props/index.js';
import { BlendModes } from '../types/index.js';
import { updateGraphicsProps, updateSpriteProps } from '../utils/properties.js';
import { PixiDisplayObject } from './pixi-display-object.js';

/** Displays a source texture and positions it relative to the parent scene. */
export class PixiSprite<
  Item extends Sprite = Sprite,
  Props extends PixiSpriteProps = PixiSpriteProps,
> extends PixiDisplayObject<Item, Props> {
  #unsubscribe?: () => void;

  /** Initializes the element with a new sprite or a supplied sprite. */
  constructor(element?: Item) {
    super(element ?? (new Sprite() as Item));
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
    super.disconnectedCallback();
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const source = this.value('texture');
    const texture =
      this.incomingContext?.texture.loadedTexture(source) ??
      (source instanceof Texture ? source : undefined);
    if (texture && this.element.texture !== texture) {
      this.element.texture = texture;
    } else if (
      !source &&
      this.resetEmptyTexture &&
      this.element.texture !== Texture.EMPTY
    ) {
      this.element.texture = Texture.EMPTY;
    }
    super.applyProps();
    updateSpriteProps(this.element, {
      anchorX: this.value('alignX') ?? this.value('anchorX', 0),
      anchorY: this.value('alignY') ?? this.value('anchorY', 0),
      roundPixels: this.value('roundPixels', false),
    });
    this.align();
    updateGraphicsProps(this.element, {
      blendMode: this.value('blendMode', BlendModes.Normal),
      tint: this.value('tint', 0xffffff),
    });
  }

  /** Indicates whether removing the source clears the current texture. */
  protected get resetEmptyTexture() {
    return true;
  }

  /** Positions the sprite relative to the parent's measured dimensions. */
  private align() {
    const parent = this.incomingContext?.parent;
    const alignX = this.value('alignX');
    const alignY = this.value('alignY');
    if (parent && alignX !== undefined) {
      this.element.x = parent.width * alignX + (this.value('x', 0) ?? 0);
    }
    if (parent && alignY !== undefined) {
      this.element.y = parent.height * alignY + (this.value('y', 0) ?? 0);
    }
  }

  /** Synchronizes the element with the measured scene geometry. */
  sceneMeasure() {
    this.align();
    super.sceneMeasure();
  }
}
