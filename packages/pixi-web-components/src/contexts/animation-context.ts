import type { Ticker } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import type { AnimationContextType } from '../types/index.js';
import { StoreContext } from './store-context.js';

/** Tracks frame timing and runs callbacks against the canvas animation clock. */
export class AnimationContext extends StoreContext<AnimationContextType> {
  /** Creates an animation clock with no recorded frames. */
  constructor(canvas: PixiCanvas) {
    super(canvas, {
      frameId: 0,
      elapsed: 0,
      fps: 0,
      averageFps: 0,
      minFps: 0,
      maxFps: 0,
      history: [],
    });
  }

  /** Returns the number of frames processed by the context. */
  get frameId() {
    return this.state.frameId;
  }
  /** Returns the last frame duration in milliseconds, adjusted for playback speed. */
  get elapsed() {
    return this.state.elapsed;
  }
  /** Returns the last measured frames-per-second value. */
  get fps() {
    return this.state.fps;
  }
  /** Returns the rounded average of the recent frame-rate samples. */
  get averageFps() {
    return this.state.averageFps;
  }
  /** Returns the minimum recent frame rate. */
  get minFps() {
    return this.state.minFps;
  }
  /** Returns the maximum recent frame rate. */
  get maxFps() {
    return this.state.maxFps;
  }
  /** Returns recent frame-rate samples from newest to oldest. */
  get history() {
    return this.state.history;
  }

  /** Records a Pixi tick and updates the rolling frame-rate statistics. */
  tick(ticker: Ticker, speed: number) {
    if (speed <= 0) {
      return;
    }
    const fps = Math.round(ticker.FPS);
    const history = [fps, ...this.history.slice(0, 119)];
    this.replace({
      frameId: this.frameId + 1,
      elapsed: ticker.deltaMS * speed,
      fps,
      history,
      averageFps: Math.round(
        history.reduce((total, sample) => {
          return total + sample;
        }, 0) / history.length,
      ),
      minFps: Math.min(...history),
      maxFps: Math.max(...history),
    });
  }

  /** Runs an effect at the selected frame rate and returns a cleanup function. */
  animatedEffect(effect: () => void | (() => void), frameRate = 60) {
    let lastFrame = -1;
    let cleanup: void | (() => void);
    const unsubscribe = this.#watchElapsed((elapsed) => {
      const frame = Math.floor((elapsed * frameRate) / 1000);
      if (frame === lastFrame) {
        return;
      }

      lastFrame = frame;
      cleanup?.();
      cleanup = effect();
    });

    return () => {
      unsubscribe();
      cleanup?.();
    };
  }

  /** Publishes normalized progress until the duration ends, or loops when requested. */
  animatedProgress(
    duration: number,
    listener: (progress: number) => void,
    loop = false,
  ) {
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new RangeError('Duration must be positive.');
    }
    let lastProgress = -1;
    return this.#watchElapsed((elapsed) => {
      const progress = loop
        ? (elapsed / duration) % 1
        : Math.min(1, elapsed / duration);
      if (progress === lastProgress) {
        return;
      }

      lastProgress = progress;
      listener(progress);
    });
  }

  /** Reports changes to the current frame index in a fixed-rate sequence. */
  frameAnimation(
    initialFrame: number,
    frameCount: number,
    fps: number,
    listener: (frame: number) => void,
  ) {
    if (frameCount < 1 || fps <= 0) {
      listener(initialFrame);
      return () => {
        return undefined;
      };
    }

    let lastFrame = -1;
    return this.#watchElapsed(
      (elapsed) => {
        const frame = Math.floor((elapsed * fps) / 1000) % frameCount;
        if (frame === lastFrame) {
          return;
        }

        lastFrame = frame;
        listener(frame);
      },
      (initialFrame * 1000) / fps,
    );
  }

  /** Sums frame deltas for one subscriber, starting from the supplied elapsed time. */
  #watchElapsed(listener: (elapsed: number) => void, initialElapsed = 0) {
    let elapsed = initialElapsed;
    let previousFrame = this.frameId;
    return this.subscribe(({ frameId, elapsed: delta }) => {
      // An immediate subscription snapshot should not count the last published
      // frame again.
      if (frameId !== previousFrame) {
        elapsed += delta;
      }
      previousFrame = frameId;
      listener(elapsed);
    });
  }
}
