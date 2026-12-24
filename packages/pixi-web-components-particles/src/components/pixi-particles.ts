import {
  PixiDisplayObject,
  type TextureContextType,
} from '@mcastiello/pixi-web-components';
import { Container, Texture, Ticker } from 'pixi.js';
import { ParticleEmitter } from '../particle-emitter.js';
import type {
  ParticleEmitterConfig,
  PixiParticlesBasicProps,
} from '../props/pixi-particles-props.js';

type ParticleProps = PixiParticlesBasicProps & {
  config?: ParticleEmitterConfig;
};

/** Renders a particle emitter as a child of the Pixi scene. */
export class PixiParticles extends PixiDisplayObject<Container, ParticleProps> {
  private activeEmitter?: ParticleEmitter;
  private activeConfig?: ParticleEmitterConfig;
  private activeTextures: Texture[] = [];
  private activeEmit?: boolean;
  private stopSubscriptions?: () => void;
  private activeAnimation?: NonNullable<PixiParticles['context']>['animation'];
  private activeTextureContext?: NonNullable<
    PixiParticles['context']
  >['texture'];

  /** Creates the native container that owns the emitter's particle batches. */
  constructor() {
    super(new Container());
  }

  /** Returns the emitter configuration. */
  get config() {
    return this.props.config;
  }

  /** Replaces the emitter configuration. */
  set config(config: ParticleEmitterConfig | undefined) {
    this.props = { ...this.props, config };
  }

  /** Returns the currently mounted emitter, when configured. */
  get emitter() {
    return this.activeEmitter;
  }

  /** Mounts the emitter after the element joins a scene. */
  connectedCallback() {
    super.connectedCallback();
    this.applyProps();
  }

  /** Releases particle batches, clock listeners, and texture subscriptions. */
  disconnectedCallback() {
    this.stopSubscriptions?.();
    this.stopSubscriptions = undefined;
    this.activeAnimation = undefined;
    this.activeTextureContext = undefined;
    this.disposeEmitter();
    super.disconnectedCallback();
  }

  /** Updates emitter state and starts tracking the current scene contexts. */
  protected applyProps() {
    super.applyProps();
    if (!this.isConnected) {
      return;
    }

    this.reconcileEmitter();
    this.subscribeToScene();
  }

  /** Tracks the canvas clock and refreshes the emitter when its textures load. */
  private subscribeToScene() {
    const animation = this.context?.animation;
    const texture = this.context?.texture;
    if (
      animation === this.activeAnimation &&
      texture === this.activeTextureContext
    ) {
      return;
    }

    this.stopSubscriptions?.();
    this.activeAnimation = animation;
    this.activeTextureContext = texture;
    let lastFrame: number | undefined;
    const unsubscribeAnimation = animation?.subscribe(
      ({ frameId, elapsed }) => {
        if (
          frameId === lastFrame ||
          !this.isConnected ||
          animation !== this.context?.animation
        ) {
          return;
        }
        lastFrame = frameId;
        // A shared Pixi ticker advances auto-updating emitters independently of
        // the canvas clock.
        if (!this.activeConfig?.autoUpdate) {
          this.advance(elapsed);
        }
      },
    );
    const unsubscribeTexture = texture?.subscribe(({ textures }) => {
      if (this.isConnected && texture === this.context?.texture) {
        this.reconcileEmitter(textures);
      }
    });
    this.stopSubscriptions = () => {
      unsubscribeAnimation?.();
      unsubscribeTexture?.();
    };
  }

  /** Rebuilds the emitter when its configuration or resolved textures change. */
  private reconcileEmitter(
    textureMap: TextureContextType['textures'] | undefined = this.context
      ?.texture?.textures,
  ) {
    const config = this.config;
    const names = this.value('textures', '') ?? '';
    const textures = String(names)
      .split(/\s+/)
      .map((id) => {
        return textureMap?.[id];
      })
      .filter((texture): texture is Texture => {
        return texture instanceof Texture;
      });
    const changed =
      config !== this.activeConfig ||
      textures.length !== this.activeTextures.length ||
      textures.some((texture, index) => {
        return texture !== this.activeTextures[index];
      });

    if (changed) {
      this.disposeEmitter();
      if (config) {
        this.activeEmitter = new ParticleEmitter(
          this.element,
          textures,
          config,
        );
        this.activeConfig = config;
        this.activeTextures = textures;
        if (config.autoUpdate) {
          Ticker.shared.add(this.advanceShared);
        }
      }
      this.context?.rendering?.update();
    }

    const emitting = this.value('emit', config?.emit ?? true) !== false;
    if (this.activeEmitter && this.activeEmit !== emitting) {
      this.activeEmitter.emit = emitting;
      this.activeEmit = emitting;
    }
  }

  /** Advances the emitter on Pixi's shared ticker. */
  private advanceShared = (frame: Ticker) => {
    return this.advance(frame.deltaMS);
  };

  /** Advances particle simulation by elapsed milliseconds and requests a redraw. */
  private advance(elapsedMilliseconds: number) {
    if (!this.activeEmitter) {
      return;
    }
    this.activeEmitter.update(elapsedMilliseconds * 0.001);
    this.context?.rendering?.update();
  }

  /** Stops the shared ticker and destroys batches without disposing shared textures. */
  private disposeEmitter() {
    if (this.activeConfig?.autoUpdate) {
      Ticker.shared.remove(this.advanceShared);
    }
    this.activeEmitter?.destroy();
    this.activeEmitter = undefined;
    this.activeConfig = undefined;
    this.activeTextures = [];
    this.activeEmit = undefined;
  }
}
