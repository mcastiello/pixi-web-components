import { Texture, TilingSprite } from 'pixi.js';
import type { PixiTilingSpriteProps } from '../props/index.js';
import { BlendModes } from '../types/index.js';
import { updateGraphicsProps, updateSpriteProps, updateTilingSpriteProps } from '../utils/properties.js';
import { PixiDisplayObject } from './pixi-display-object.js';

/** Repeats a texture over an area with independent offset and scale. */
export class PixiTilingSprite extends PixiDisplayObject<TilingSprite, PixiTilingSpriteProps> {
  #unsubscribe?: () => void;

  /** Creates a tiling sprite with an empty texture until a source loads. */
  constructor() {
    super(new TilingSprite({ texture: Texture.EMPTY }));
  }

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    super.connectedCallback();
    this.#unsubscribe = this.incomingContext?.texture.subscribe(() => this.applyProps());
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#unsubscribe?.();
    super.disconnectedCallback();
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const source = this.value('texture');
    this.element.texture = this.incomingContext?.texture.loadedTexture(source) ?? Texture.EMPTY;
    super.applyProps();
    if (this.value('width') === undefined) this.element.width = this.element.texture.width;
    if (this.value('height') === undefined) this.element.height = this.element.texture.height;
    updateSpriteProps(this.element, {
      anchorX: this.value('alignX') ?? this.value('anchorX', 0),
      anchorY: this.value('alignY') ?? this.value('anchorY', 0),
      roundPixels: this.value('roundPixels', false),
    });
    updateGraphicsProps(this.element, { blendMode: this.value('blendMode', BlendModes.Normal), tint: this.value('tint', 0xffffff) });
    updateTilingSpriteProps(this.element, {
      tileX: this.value('tileX', 0), tileY: this.value('tileY', 0),
      tileScaleX: this.value('tileScaleX', 1), tileScaleY: this.value('tileScaleY', 1),
      clampMargin: this.value('clampMargin', 0.5), uvRespectAnchor: this.value('uvRespectAnchor', false),
    });
  }

  /** Synchronizes the element with the measured scene geometry. */
  sceneMeasure() {
    const parent = this.incomingContext?.parent;
    const alignX = this.value('alignX');
    const alignY = this.value('alignY');
    if (parent && alignX !== undefined) this.element.x = parent.width * alignX + (this.value('x', 0) ?? 0);
    if (parent && alignY !== undefined) this.element.y = parent.height * alignY + (this.value('y', 0) ?? 0);
    super.sceneMeasure();
  }
}
