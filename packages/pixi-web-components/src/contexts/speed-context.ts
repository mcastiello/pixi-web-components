import type { PixiCanvas } from '../components/pixi-canvas.js';
import { StoreContext } from './store-context.js';

export const initialSpeedState = { speed: 1 };

/** Controls the playback speed of the canvas animation clock. */
export class SpeedContext extends StoreContext<{ speed: number }> {
  /** Creates a context that starts at normal playback speed. */
  constructor(canvas: PixiCanvas) {
    super(canvas, initialSpeedState);
  }

  /** Returns the active playback multiplier. */
  get speed() {
    return this.state.speed;
  }
  /** Doubles playback speed or resumes normal speed if paused. */
  increase() {
    this.setSpeed(this.speed > 0 ? this.speed * 2 : 1);
  }
  /** Halves the current playback speed. */
  decrease() {
    this.setSpeed(this.speed / 2);
  }
  /** Resumes normal playback speed. */
  play() {
    this.setSpeed(1);
  }
  /** Stops the scene animation clock. */
  pause() {
    this.setSpeed(0);
  }
  /** Sets a distinct finite, nonnegative playback multiplier. */
  setSpeed(speed: number) {
    if (Number.isFinite(speed) && speed >= 0 && speed !== this.speed) {
      this.replace({ speed });
    }
  }
}
