import { Assets, Texture } from 'pixi.js';
import type { PixiTextureProps } from '../props/index.js';
import { PixiBaseComponent } from './pixi-base-component.js';

/** Loads a texture and publishes it to compatible parent components. */
export class PixiTexture<
  Props extends PixiTextureProps = PixiTextureProps,
> extends PixiBaseComponent<Props> {
  #source?: string;
  #loadedTexture?: Texture;
  #loadVersion = 0;

  /** Returns the current native texture, if one is available. */
  get texture() {
    return this.#loadedTexture;
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    const source = this.value('src');
    if (source !== this.#source) {
      this.#source = source;
      const request = ++this.#loadVersion;
      this.#setTexture(undefined);
      if (source) {
        void Assets.load<unknown>(source)
          .then((asset) => {
            // A newer source or a disconnection invalidates this result.
            if (request !== this.#loadVersion) {
              return;
            }
            if (!(asset instanceof Texture)) {
              throw new TypeError('Asset is not a Pixi texture.');
            }
            this.#setTexture(asset);
            this.props.onLoad?.();
            this.emit('load', asset);
          })
          .catch((error: unknown) => {
            if (request === this.#loadVersion) {
              this.emit('asset-error', { src: source, error });
            }
          });
      }
    }
    this.publishTexture(this.texture);
  }

  /** Stores and publishes the newly resolved texture. */
  #setTexture(texture?: Texture) {
    this.#loadedTexture = texture;
    this.publishTexture(texture);
  }

  /** Publishes the texture to the current scene context with its optional name. */
  protected publishTexture(texture?: Texture) {
    const context = this.incomingContext;
    if (!context) {
      return;
    }
    const name = this.value('name');
    if (texture && name) {
      texture.label = name;
    }
    context.texture.textureUpdate(context, this, texture);
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#loadVersion++;
    this.#source = undefined;
    this.#setTexture(undefined);
    super.disconnectedCallback();
  }
}
