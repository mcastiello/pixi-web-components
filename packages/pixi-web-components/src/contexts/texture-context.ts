import { AnimatedSprite, Assets, Spritesheet, Texture } from 'pixi.js';
import type { Sprite, TilingSprite } from 'pixi.js';
import { isSprite } from '../props/index.js';
import type { PixiContext } from './index.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import type {
  LoadResourceType,
  ResourceDataType,
  TextureContextType,
} from '../types/index.js';
import type { TextureDataType } from '../types/texture-context-type.js';
import { StoreContext } from './store-context.js';

const requests = new Map<string, { src: string; promise: Promise<unknown> }>();
const stores = new Set<TextureContext>();
let snapshot: TextureContextType = { textures: {}, resources: {} };
const cleanName = (name: string) => {
  return name.replace(/(?:\.\w+|_image)$/, '');
};

/** Builds the cache entries for one texture or a sheet and its named frames. */
function assetTextures(name: string, asset: unknown): TextureDataType {
  if (asset instanceof Texture) {
    return { [name]: asset };
  }
  if (!(asset instanceof Spritesheet)) {
    return {};
  }

  const textures: TextureDataType = {};
  textures[name] = Object.entries(asset.textures).map(
    ([frameName, texture]) => {
      const alias = cleanName(frameName);
      textures[alias] = texture;
      return alias;
    },
  );
  return textures;
}

/**
 * Shares pending requests by alias and refreshes connected canvases after a
 * successful load.
 */
function loadAsset(name: string, src: string) {
  const cached = requests.get(name);
  if (cached) {
    if (cached.src !== src) {
      console.warn(
        `Cannot override resource ${name} from ${cached.src} with ${src}. Use a unique name.`,
      );
    }
    return cached.promise;
  }

  // Register the request before asking Pixi to load it, so canvases can share it.
  const promise = Promise.resolve()
    .then(async () => {
      Assets.add({ alias: name, src });
      const asset: unknown = await Assets.load(name);
      const alias = cleanName(name);
      snapshot = {
        textures: { ...snapshot.textures, ...assetTextures(alias, asset) },
        resources: { ...snapshot.resources, [alias]: asset },
      };
      stores.forEach((store) => {
        return store.refresh();
      });
    })
    .catch((error: unknown) => {
      requests.delete(name);
      throw error;
    });
  requests.set(name, { src, promise });
  return promise;
}

/** Loads and resolves textures and tracks frame contributions from scene elements. */
export class TextureContext extends StoreContext<TextureContextType> {
  #loadGeneration = 0;
  readonly #frames = new WeakMap<AnimatedSprite, Map<object, Texture>>();

  /** Creates a canvas texture context using the shared cache snapshot. */
  constructor(canvas: PixiCanvas) {
    super(canvas, snapshot);
  }

  /** Returns loaded textures and ordered frame aliases. */
  get textures() {
    return this.state.textures;
  }
  /** Returns loaded assets indexed by normalized alias. */
  get resources() {
    return this.state.resources;
  }

  /** Registers the context to receive updates from the shared cache. */
  connect() {
    stores.add(this);
    this.refresh();
  }

  /**
   * Unregisters the context and suppresses callbacks from requests already in
   * flight.
   */
  disconnect() {
    stores.delete(this);
    this.#loadGeneration++;
  }

  /** Publishes the latest shared texture and resource cache. */
  refresh() {
    if (this.textures !== snapshot.textures) {
      this.replace(snapshot);
    }
  }

  /**
   * Loads asset aliases and optionally reports aggregate load progress and
   * completion.
   */
  async load(
    resources: LoadResourceType,
    onProgress?: (progress: number) => void,
    onComplete?: (resources: ResourceDataType) => void,
  ) {
    const generation = ++this.#loadGeneration;
    const entries = Object.entries(resources);
    if (!entries.length) {
      return;
    }
    let finished = 0;
    await Promise.all(
      entries.map(async ([name, src]) => {
        try {
          await loadAsset(name, src);
        } catch (error) {
          if (generation === this.#loadGeneration) {
            this.canvas.emit('asset-error', { name, src, error });
          }
        }
        if (generation === this.#loadGeneration) {
          onProgress?.((++finished / entries.length) * 100);
        }
      }),
    );
    if (generation === this.#loadGeneration) {
      onComplete?.(this.resources);
    }
  }

  /** Resolves a native texture or alias to a loaded Pixi texture. */
  loadedTexture(value?: Texture | string) {
    if (typeof value !== 'string') {
      return value;
    }
    const texture = this.textures[value] ?? this.textures[cleanName(value)];
    return texture instanceof Texture ? texture : undefined;
  }

  /** Updates a sprite texture and retains its scale unless dimensions are provided. */
  texture(
    sprite: Sprite | TilingSprite,
    value?: Texture | string,
    width?: number,
    height?: number,
  ) {
    const resolved = this.loadedTexture(value);
    if (!resolved) {
      return;
    }
    if (sprite.texture !== resolved) {
      const scale = sprite.scale.clone();
      sprite.texture = resolved;
      sprite.scale.copyFrom(scale);
    }
    if (width !== undefined) {
      sprite.width = width;
    }
    if (height !== undefined) {
      sprite.height = height;
    }
    this.canvas.context?.rendering.update();
  }

  /** Returns textures contributed to an animated sprite in registration order. */
  providedFrames(sprite: AnimatedSprite) {
    return [...(this.#frames.get(sprite)?.values() ?? [])];
  }

  /** Routes a texture contribution to a sprite, animation, or graphics scope. */
  textureUpdate(context: PixiContext, owner: object, texture?: Texture) {
    const target = context.parent.parent;
    if (target instanceof AnimatedSprite) {
      this.#updateFrame(target, context, owner, texture);
    } else if (isSprite(target)) {
      context.props.setOverrides(owner, texture ? { texture } : undefined);
      context.rendering.update();
    } else {
      context.shapeTexture.setTexture(texture, owner);
    }
  }

  /**
   * Records the frame declared by one child while preserving the order of the
   * other children.
   */
  #updateFrame(
    sprite: AnimatedSprite,
    context: PixiContext,
    owner: object,
    texture?: Texture,
  ) {
    let frames = this.#frames.get(sprite);
    if (!frames) {
      frames = new Map();
      this.#frames.set(sprite, frames);
    }

    if (texture === undefined) {
      if (!frames.delete(owner)) {
        return;
      }
    } else {
      if (frames.get(owner) === texture) {
        return;
      }
      frames.set(owner, texture);
    }

    const first = frames.values().next().value;
    context.props.setOverrides(owner, first ? { texture: first } : undefined);
    // Pixi requires a nonempty texture sequence.
    if (!frames.size) {
      sprite.textures = [Texture.EMPTY];
    }
    context.rendering.update();
  }

  /** Applies a loaded frame sequence and returns the sprite's active frame count. */
  frames(sprite: AnimatedSprite, frames?: string | string[]) {
    const sequence =
      typeof frames === 'string' ? this.textures[frames] : frames;
    const textures = Array.isArray(sequence)
      ? sequence
          .map((name) => {
            return this.loadedTexture(name);
          })
          .filter((texture) => {
            return texture !== undefined;
          })
      : [];
    if (
      textures.length &&
      (textures.length !== sprite.totalFrames ||
        textures.some((texture, index) => {
          return sprite.textures[index] !== texture;
        }))
    ) {
      sprite.textures = textures;
      this.canvas.context?.rendering.update();
    }
    return sprite.totalFrames;
  }
}
