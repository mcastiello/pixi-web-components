import type { Easing } from './easing.js';

/** Selects how a timeline advances or stops. */
export enum TweenState {
  Reset,
  Play,
  Stop,
  Loop,
  Alternate,
  Set,
}

/** Selects the direction of timeline movement. */
export enum TweenDirection {
  Forward,
  Backward,
}

/** Identifies the lifecycle change reported by a tween. */
export enum TweenEvent {
  AnimationStart,
  AnimationComplete,
  AnimationIterate,
  AnimationInvert,
}

export type TweenControls = {
  /** Advances to the end of the timeline in the selected direction. */
  play: (direction?: TweenDirection) => void;
  /** Repeats the timeline in the selected direction. */
  loop: (direction?: TweenDirection) => void;
  /** Reverses the direction at each endpoint. */
  alternate: (direction?: TweenDirection) => void;
  /** Pauses the timeline and optionally restores its starting values. */
  stop: (reset?: boolean) => void;
  /** Reverses the current direction. */
  reverse: () => void;
  /** Seeks to a time in milliseconds and pauses playback. */
  setTime: (time: number) => void;
};

export type TweenProps = Record<string, number>;
export type TweenData = TweenProps | number;

export type TweenContextType<T extends TweenData> = {
  readonly state: T;
  readonly controls: TweenControls;
  /** Subscribes to value changes and returns a cleanup function. */
  subscribe(listener: (state: T) => void): () => void;
};

export type TweenComponentProps = {
  [property: string]: unknown;
  duration?: number;
  ease?: Easing | string;
  easeParams?: string;
  state?: TweenState | string;
  time?: number;
  direction?: TweenDirection | string;
  targets?: TweenProps;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
  onAnimationInvert?: () => void;
  onAnimationIterate?: () => void;
};
