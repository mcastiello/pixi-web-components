import type { AnimationContext } from '@mcastiello/pixi-web-components';
import { createStore, type ActionDefinition } from '@mcastiello/simple-store';
import {
  Easing,
  TweenDirection,
  TweenEvent,
  TweenState,
  type TweenContextType,
  type TweenControls,
  type TweenData,
  type TweenProps,
} from '../types/index.js';
import { resolveEasing } from '../utils/easing.js';

type TweenValues<T> = { value: T };
type TweenActions<T> = { update: ActionDefinition<'update', TweenValues<T>> };

/** Interpolates scalar values or matching numeric properties. */
function interpolate<T extends TweenData>(from: T, to: T, position: number): T {
  if (typeof from === 'number' && typeof to === 'number') {
    return (from + (to - from) * position) as T;
  }
  if (typeof from === 'number' || typeof to === 'number') {
    return from;
  }

  const values: TweenProps = {};
  for (const [name, end] of Object.entries(to)) {
    const start = from[name];
    if (typeof start === 'number') {
      values[name] = start + (end - start) * position;
    }
  }
  return values as T;
}

/** Compares tween values so subscribers only receive meaningful updates. */
function equalValues<T extends TweenData>(first: T, second: T) {
  if (Object.is(first, second)) {
    return true;
  }
  if (typeof first === 'number' || typeof second === 'number') {
    return false;
  }
  const properties = Object.keys(first);
  return (
    properties.length === Object.keys(second).length &&
    properties.every((key) => {
      return Object.is(first[key], second[key]);
    })
  );
}

/** Wraps a position into the timeline, including positions before zero. */
function wrapPosition(value: number, duration: number) {
  return ((value % duration) + duration) % duration;
}

/** Manages tween playback and publishes the interpolated values. */
export class TweenContext<
  T extends TweenData = TweenProps,
> implements TweenContextType<T> {
  private duration = 1;
  private easing = resolveEasing(Easing.Linear);
  private progress = 0;
  private direction = TweenDirection.Forward;
  private mode = TweenState.Stop;
  private clock?: AnimationContext;
  private unsubscribeClock?: () => void;
  private readonly store;

  /** Initializes the timeline at its starting values. */
  constructor(
    private from: T,
    private to: T,
    duration = 1000,
    ease: Easing | string = Easing.Linear,
    easeParams?: string,
    private readonly onEvent?: (event: TweenEvent) => void,
  ) {
    this.store = createStore<TweenValues<T>, TweenActions<T>>(
      (_state, { payload }) => {
        return payload;
      },
      { value: interpolate(from, to, 0) },
    );
    this.configure(duration, ease, easeParams);
  }

  /** Returns the most recently interpolated value. */
  get state(): T {
    return this.store.state.value ?? this.from;
  }

  /**
   * Subscribes to interpolated values until the returned cleanup function is
   * called.
   */
  subscribe(listener: (state: T) => void) {
    return this.store.subscribe(({ value }) => {
      return listener(value);
    });
  }

  /** Exposes timeline playback and seeking commands. */
  readonly controls: TweenControls = {
    /** Plays the timeline once. */
    play: (direction) => {
      return this.start(TweenState.Play, direction);
    },
    /** Repeats the timeline in the selected direction. */
    loop: (direction) => {
      return this.start(TweenState.Loop, direction);
    },
    /** Reverses the timeline at each endpoint. */
    alternate: (direction) => {
      return this.start(TweenState.Alternate, direction);
    },
    /** Stops playback and restores the starting values if requested. */
    stop: (reset) => {
      this.mode = TweenState.Stop;
      if (reset) {
        this.direction = TweenDirection.Forward;
        this.setProgress(0);
      }
    },
    /** Seeks to a clamped position in milliseconds and stops playback. */
    setTime: (time) => {
      if (!Number.isFinite(time)) {
        return;
      }
      this.mode = TweenState.Stop;
      this.direction = TweenDirection.Forward;
      this.setProgress(
        Math.min(Math.max(time, 0), this.duration) / this.duration,
      );
    },
    /** Changes playback direction and reports the inversion. */
    reverse: () => {
      this.direction =
        this.direction === TweenDirection.Forward
          ? TweenDirection.Backward
          : TweenDirection.Forward;
      this.onEvent?.(TweenEvent.AnimationInvert);
    },
  };

  /** Applies a duration and easing curve while preserving the current progress. */
  configure(
    duration: number,
    ease: Easing | string = Easing.Linear,
    easeParams?: string,
  ) {
    this.duration = Number.isFinite(duration) && duration > 0 ? duration : 1;
    this.easing = resolveEasing(ease, easeParams);
    this.publish();
  }

  /** Changes endpoints while preserving the current progress. */
  setValues(from: T, to: T) {
    if (equalValues(this.from, from) && equalValues(this.to, to)) {
      return;
    }
    this.from = from;
    this.to = to;
    this.publish();
  }

  /** Advances the tween from the supplied canvas clock. */
  connect(animation?: AnimationContext) {
    if (this.clock === animation) {
      return;
    }
    this.disconnect();
    this.clock = animation;
    let lastFrame: number | undefined;
    this.unsubscribeClock = animation?.subscribe(({ frameId, elapsed }) => {
      if (this.clock !== animation || frameId === lastFrame) {
        return;
      }
      // Subscribing delivers the current frame immediately. Wait for the next
      // new frame to advance.
      const isFirstFrame = lastFrame === undefined;
      lastFrame = frameId;
      if (!isFirstFrame) {
        this.advance(elapsed);
      }
    });
  }

  /** Unsubscribes from the current canvas clock. */
  disconnect() {
    this.clock = undefined;
    this.unsubscribeClock?.();
    this.unsubscribeClock = undefined;
  }

  /** Advances a timeline by elapsed milliseconds. */
  advance(elapsed: number) {
    if (
      this.mode === TweenState.Stop ||
      !Number.isFinite(elapsed) ||
      elapsed <= 0
    ) {
      return;
    }
    const backward = this.direction === TweenDirection.Backward;
    const position = this.progress * this.duration;
    const next = position + (backward ? -elapsed : elapsed);
    let event: TweenEvent | undefined;

    switch (this.mode) {
      case TweenState.Play:
        event = this.advanceOnce(next, backward);
        break;
      case TweenState.Loop:
        event = this.advanceLoop(next);
        break;
      case TweenState.Alternate:
        event = this.advanceAlternate(position, elapsed, backward);
        break;
    }
    if (event !== undefined) {
      this.onEvent?.(event);
    }
  }

  /** Stops a single run when it reaches the selected endpoint. */
  private advanceOnce(position: number, backward: boolean) {
    const completed = backward ? position <= 0 : position >= this.duration;
    if (completed) {
      this.mode = TweenState.Stop;
    }
    this.setProgress(
      Math.min(Math.max(position, 0), this.duration) / this.duration,
    );
    return completed ? TweenEvent.AnimationComplete : undefined;
  }

  /** Wraps a repeating tween and reports when it has crossed an endpoint. */
  private advanceLoop(position: number) {
    const wrapped = position < 0 || position >= this.duration;
    this.setProgress(wrapPosition(position, this.duration) / this.duration);
    return wrapped ? TweenEvent.AnimationIterate : undefined;
  }

  /** Handles alternating playback even when one frame crosses several endpoints. */
  private advanceAlternate(
    position: number,
    elapsed: number,
    backward: boolean,
  ) {
    // Treat forward and backward travel as two halves of one cycle, then
    // reflect the second half.
    const cycle = this.duration * 2;
    const phase = backward ? cycle - position : position;
    const travelled = phase + elapsed;
    const wrapped = wrapPosition(travelled, cycle);
    const direction =
      wrapped < this.duration
        ? TweenDirection.Forward
        : TweenDirection.Backward;
    const crossedEndpoint =
      Math.floor(travelled / this.duration) !==
      Math.floor(phase / this.duration);
    const inverted = direction !== this.direction || crossedEndpoint;

    this.direction = direction;
    this.setProgress(Math.min(wrapped, cycle - wrapped) / this.duration);
    return inverted ? TweenEvent.AnimationInvert : undefined;
  }

  /** Starts playback in the selected mode and reports the start event. */
  private start(mode: TweenState, direction = TweenDirection.Forward) {
    this.mode = mode;
    this.direction = direction;
    this.onEvent?.(TweenEvent.AnimationStart);
  }

  /** Sets normalized progress and publishes the resulting values. */
  private setProgress(progress: number) {
    this.progress = progress;
    this.publish();
  }

  /** Interpolates at eased progress and notifies the store if the value changed. */
  private publish() {
    const next = interpolate(this.from, this.to, this.easing(this.progress));
    if (!equalValues(this.state, next)) {
      this.store.dispatch('update', { value: next });
    }
  }
}
