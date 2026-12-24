import { AnimatedSprite, Texture } from 'pixi.js';
import type { PixiAnimatedSpriteProps } from '../props/index.js';
import { PixiSprite } from './pixi-sprite.js';

/** Advances a sequence of sprite frames using the canvas playback clock. */
export class PixiAnimatedSprite extends PixiSprite<
  AnimatedSprite,
  PixiAnimatedSpriteProps
> {
  #framePosition = 0;
  #startFrame = 0;
  #frameCount = 1;

  /** Creates an animated sprite controlled by the canvas ticker. */
  constructor() {
    super(new AnimatedSprite({ textures: [Texture.EMPTY], autoUpdate: false }));
  }

  /** Keeps the current frame when a separate source texture is removed. */
  protected get resetEmptyTexture() {
    return false;
  }

  /** Resolves frame textures and recalculates the playback start frame. */
  protected applyProps() {
    super.applyProps();
    const texture = this.incomingContext?.texture;
    const frames = this.value('frames');
    if (frames !== undefined) {
      texture?.frames(this.element, frames);
    } else {
      const provided = texture?.providedFrames(this.element) ?? [];
      if (
        provided.length &&
        (provided.length !== this.element.totalFrames ||
          provided.some((frame, index) => {
            return this.element.textures[index] !== frame;
          }))
      ) {
        this.element.textures = provided;
      }
    }
    const currentFrame = this.value('currentFrame', 0) ?? 0;
    const initial = Number.isFinite(currentFrame)
      ? Math.max(
          0,
          Math.min(this.element.totalFrames - 1, Math.trunc(currentFrame)),
        )
      : 0;
    if (
      initial !== this.#startFrame ||
      this.#frameCount !== this.element.totalFrames ||
      (!this.value('playing', false) && this.value('resetOnStop', true))
    ) {
      this.#startFrame = initial;
      this.#frameCount = this.element.totalFrames;
      this.#framePosition = initial;
      this.element.gotoAndStop(initial);
    }
  }

  /** Advances complete frame steps while retaining fractional elapsed time. */
  protected onFrame(elapsed: number) {
    super.onFrame(elapsed);
    const fps = this.value('fps', 60) ?? 60;
    if (
      elapsed <= 0 ||
      !this.value('playing', false) ||
      !Number.isFinite(fps) ||
      fps <= 0
    ) {
      return;
    }
    const previous = Math.floor(this.#framePosition);
    this.#framePosition += (elapsed * fps) / 1000;
    const next = Math.floor(this.#framePosition);
    const count = this.element.totalFrames;
    if (next === previous) {
      return;
    }
    if (Math.floor((next + 1) / count) > Math.floor((previous + 1) / count)) {
      this.props.onAnimationComplete?.();
      this.emit('animation-complete', this.element);
    }
    // Keep the fractional frame so uneven ticker intervals do not accumulate drift.
    this.#framePosition %= count;
    this.element.gotoAndStop(next % count);
    this.incomingContext?.rendering.update();
  }
}
