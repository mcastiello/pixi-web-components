import {
  AnimationDirection,
  AnimationEventData,
  AnimationEvents,
  AnimationLoop,
  AnimationStates,
  AnimationSubscription,
  ClearSubscription,
} from "../../types";
import { AnimationEvent } from "../events";

export class Animation extends EventTarget {
  readonly #animationName: string;
  #animationId: number | undefined;
  #frameCount = 0;
  #speed = 1;
  #iteration = 0;
  #maxIterations = 0;
  #direction: AnimationDirection = AnimationDirection.Forward;
  #state: AnimationStates = AnimationStates.Stopped;
  #loopType: AnimationLoop = AnimationLoop.Linear;
  #totalFrames: number | undefined;

  #subscriptions: AnimationSubscription[] = [];

  constructor(animationName: string) {
    super();
    this.#animationName = animationName;
    this.addEventListener(AnimationEvents.Frame, ({ detail }: AnimationEvent) =>
      this.#subscriptions.forEach((subscription) => subscription(detail))
    );
  }

  get name() {
    return this.#animationName;
  }

  get state() {
    return this.#state;
  }

  get #animationData(): AnimationEventData {
    return {
      name: this.#animationName,
      frame: this.#frameCount,
      direction: this.#direction,
      speed: this.#speed,
      iteration: this.#iteration,
      state: this.#state,
    };
  }

  #frameUpdate() {
    this.#animationId = requestAnimationFrame(() => this.#frameUpdate());
    this.dispatchEvent(
      new AnimationEvent(AnimationEvents.Frame, this.#animationData)
    );
    const newFrame = this.#frameCount + this.#speed * this.#direction;

    if (
      this.#totalFrames &&
      ((this.#direction === AnimationDirection.Forward &&
        newFrame >= this.#totalFrames) ||
        (this.#direction === AnimationDirection.Backward && newFrame < 0))
    ) {
      this.#iteration++;
      if (this.#loopType === AnimationLoop.Alternate) {
        this.invert();
      }
      this.dispatchEvent(
        new AnimationEvent(AnimationEvents.Loop, this.#animationData)
      );
      if (this.#maxIterations && this.#iteration >= this.#maxIterations) {
        this.stop();
      }
    }

    if (this.#state === AnimationStates.Playing) {
      this.frame = this.#frameCount + this.#speed * this.#direction;
    }
  }

  set totalFrames(value: number | undefined) {
    this.#totalFrames = value > 0 ? value : undefined;
  }

  get totalFrames() {
    return this.#totalFrames;
  }

  set speed(value: number) {
    if (value < 0) {
      this.invert();
    }
    if (value !== 0) {
      this.#speed = Math.abs(value);
    }
  }

  get speed() {
    return this.#speed;
  }

  set direction(value: AnimationDirection) {
    this.#direction = value;
  }

  get direction() {
    return this.#direction;
  }

  set frame(value: number) {
    if (this.#totalFrames) {
      while (value < 0) {
        value += this.#totalFrames;
      }
      value = value % this.#totalFrames;
    }
    this.#frameCount = value >= 0 ? value : this.#frameCount;
  }

  get frame() {
    return this.#frameCount;
  }

  invert() {
    this.#direction =
      this.#direction === AnimationDirection.Forward
        ? AnimationDirection.Backward
        : AnimationDirection.Forward;
  }

  loop(type: AnimationLoop = AnimationLoop.Linear) {
    this.#loopType = type;
    this.play(0);
  }

  play(iterations = 1) {
    if (this.#state === AnimationStates.Playing) {
      this.stop();
    }
    this.#maxIterations = iterations;
    this.#state = AnimationStates.Playing;
    this.dispatchEvent(
      new AnimationEvent(AnimationEvents.Start, this.#animationData)
    );
    this.#frameUpdate();
  }

  pause() {
    if (typeof this.#animationId === "number") {
      this.#state = AnimationStates.Paused;
      this.dispatchEvent(
        new AnimationEvent(AnimationEvents.Stop, this.#animationData)
      );
      cancelAnimationFrame(this.#animationId);
      this.#animationId = undefined;
    }
  }

  stop() {
    this.pause();
    this.#state = AnimationStates.Stopped;
    this.#iteration = 0;
    this.#frameCount = 0;
  }

  reset() {
    this.stop();
    this.#speed = 1;
    this.#direction = AnimationDirection.Forward;
    this.#subscriptions = [];
  }

  subscribe(subscription: AnimationSubscription): ClearSubscription {
    this.#subscriptions.push(subscription);
    return () => {
      const index = this.#subscriptions.indexOf(subscription);
      if (index >= 0) {
        this.#subscriptions.splice(index, 1);
      }
    };
  }
}
