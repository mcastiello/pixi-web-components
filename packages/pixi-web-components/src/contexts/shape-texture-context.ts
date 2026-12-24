import type { Matrix, Texture } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import { StoreContext } from './store-context.js';

type TextureStyleState = { texture?: Texture; matrix?: Matrix };

/** Tracks the texture and sampling transform for a graphics scope. */
export class ShapeTextureContext extends StoreContext<TextureStyleState> {
  #owner?: object;

  /** Creates an untextured scope with an optional redraw callback. */
  constructor(
    canvas: PixiCanvas,
    private readonly onChange?: () => void,
  ) {
    super(canvas, {});
  }

  /** Returns the current fill or stroke texture. */
  get texture() {
    return this.state.texture;
  }
  /** Returns the transform that controls texture sampling. */
  get matrix() {
    return this.state.matrix;
  }

  /** Sets a texture or clears the texture last registered by the owner. */
  setTexture(texture?: Texture, owner?: object) {
    // Removing an older contributor must not clear a newer texture.
    if (texture === undefined && owner && this.#owner !== owner) {
      return;
    }
    this.#owner = owner;
    if (texture === this.texture) {
      return;
    }
    this.replace({ texture, matrix: this.matrix });
    this.onChange?.();
  }

  /** Updates the texture sampling transform. */
  setMatrix(matrix?: Matrix) {
    if (matrix === this.matrix) {
      return;
    }
    this.replace({ matrix, texture: this.texture });
    this.onChange?.();
  }
}
