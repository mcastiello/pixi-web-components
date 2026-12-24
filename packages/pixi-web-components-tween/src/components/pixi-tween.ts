import {
  PixiBaseComponent,
  PixiDisplayObject,
  type PixiContext,
} from '@mcastiello/pixi-web-components';
import { TweenContext } from '../contexts/tween-context.js';
import {
  Easing,
  TweenDirection,
  TweenEvent,
  TweenState,
  type TweenComponentProps,
  type TweenProps,
} from '../types/index.js';

const events = {
  [TweenEvent.AnimationStart]: ['animation-start', 'onAnimationStart'],
  [TweenEvent.AnimationComplete]: ['animation-complete', 'onAnimationComplete'],
  [TweenEvent.AnimationIterate]: ['animation-iterate', 'onAnimationIterate'],
  [TweenEvent.AnimationInvert]: ['animation-invert', 'onAnimationInvert'],
} as const;
const controlProps = new Set([
  'duration',
  'ease',
  'easeParams',
  'state',
  'time',
  'direction',
  'targets',
  'tabIndex',
]);

/** Resolves a playback mode from a property or an HTML attribute. */
function parseMode(mode: TweenComponentProps['state']) {
  switch (mode) {
    case TweenState.Play:
    case 'play':
      return TweenState.Play;
    case TweenState.Loop:
    case 'loop':
      return TweenState.Loop;
    case TweenState.Alternate:
    case 'alternate':
      return TweenState.Alternate;
    case TweenState.Reset:
    case 'reset':
      return TweenState.Reset;
    default:
      return TweenState.Stop;
  }
}

/** Finds the parent scene element that receives the tweened values. */
function findTarget(tween: PixiTween): PixiBaseComponent | undefined {
  let element: Element | null = tween;
  while (element) {
    const root = element.getRootNode();
    element =
      element.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    if (
      element instanceof PixiBaseComponent &&
      !(element instanceof PixiTween)
    ) {
      return element;
    }
  }
  return undefined;
}

/** Animates numeric properties on its nearest enclosing scene element. */
export class PixiTween extends PixiBaseComponent<TweenComponentProps> {
  /** Exposes the timeline associated with this element. */
  readonly tween = new TweenContext<TweenProps>(
    {},
    {},
    1000,
    Easing.Linear,
    undefined,
    (event) => {
      const [name, callback] = events[event];
      this.props[callback]?.();
      this.dispatchEvent(
        new CustomEvent(name, {
          detail: { state: this.tween.state, controls: this.controls },
        }),
      );
    },
  );

  private parent?: PixiBaseComponent;
  private stopTracking?: () => void;
  private startingValues: TweenProps = {};
  private timing?: {
    duration: number;
    ease: Easing | string;
    params: string | undefined;
  };
  private playback?: {
    mode: TweenState;
    direction: TweenDirection;
    time: number | undefined;
  };

  /** Exposes the controls for this element's timeline. */
  get controls() {
    return this.tween.controls;
  }

  /** Returns explicitly configured destination values. */
  get targets() {
    return this.props.targets ?? {};
  }

  /** Sets destination values without changing playback options. */
  set targets(targets: TweenProps) {
    this.props = { ...this.props, targets };
  }

  /** Connects the timeline to the scene and reads its initial settings. */
  connectedCallback() {
    super.connectedCallback();
    this.applyProps();
  }

  /** Stops the timeline and restores properties on the target element. */
  disconnectedCallback() {
    this.tween.disconnect();
    this.tween.controls.stop(true);
    this.setTargetParent(undefined);
    super.disconnectedCallback();
  }

  /** Shares the timeline with content nested inside the tween. */
  protected contextForChildren(context: PixiContext): PixiContext {
    return { ...super.contextForChildren(context), tween: this.tween };
  }

  /** Refreshes the current target, clock, and playback options. */
  protected applyProps() {
    super.applyProps();
    if (!this.isConnected) {
      return;
    }

    const target = findTarget(this);
    this.setTargetParent(target);
    this.tween.connect(this.context?.animation);
    if (target) {
      this.setEndpoints(target);
    }
    this.configureTiming();
    this.configurePlayback();
  }

  /** Captures numeric starting values once and applies the current endpoints. */
  private setEndpoints(target: PixiBaseComponent) {
    const values = this.effectiveProps;
    const targets = Object.fromEntries(
      Object.entries(values).filter((entry): entry is [string, number] => {
        return typeof entry[1] === 'number' && !controlProps.has(entry[0]);
      }),
    );
    const ends = { ...targets, ...values.targets };
    const current = target.effectiveProps;
    const native =
      target instanceof PixiDisplayObject ? target.element : undefined;
    const starts: TweenProps = {};
    for (const [property, end] of Object.entries(ends)) {
      // Retain original values when the current props already contain tween overrides.
      const start =
        this.startingValues[property] ??
        current[property] ??
        (native && Reflect.get(native, property));
      if (typeof start === 'number' && Number.isFinite(end)) {
        starts[property] = start;
      }
    }
    this.startingValues = starts;
    this.tween.setValues(starts, ends);
  }

  /** Updates duration and easing only when their settings change. */
  private configureTiming() {
    const duration = this.value('duration', 1000) ?? 1000;
    const ease = this.value('ease', Easing.Linear) ?? Easing.Linear;
    const params = this.value('easeParams');
    if (
      duration !== this.timing?.duration ||
      ease !== this.timing.ease ||
      params !== this.timing.params
    ) {
      this.timing = { duration, ease, params };
      this.tween.configure(duration, ease, params);
    }
  }

  /** Seeks the timeline and applies any changes in playback mode or direction. */
  private configurePlayback() {
    const mode = parseMode(this.value('state'));
    const directionSetting = this.value('direction');
    const direction =
      directionSetting === TweenDirection.Backward ||
      directionSetting === 'backward'
        ? TweenDirection.Backward
        : TweenDirection.Forward;
    const time = this.value('time');
    const playback = this.playback;
    this.playback = { mode, direction, time };
    if (time !== undefined && time !== playback?.time) {
      this.controls.setTime(time);
    }
    if (playback?.mode === mode && playback.direction === direction) {
      return;
    }

    switch (mode) {
      case TweenState.Play:
        this.controls.play(direction);
        break;
      case TweenState.Loop:
        this.controls.loop(direction);
        break;
      case TweenState.Alternate:
        this.controls.alternate(direction);
        break;
      case TweenState.Reset:
        this.controls.stop(true);
        break;
      default:
        this.controls.stop();
    }
  }

  /** Transfers ownership of the tween's temporary property overrides. */
  private setTargetParent(parent: PixiBaseComponent | undefined) {
    if (parent === this.parent) {
      return;
    }
    this.stopTracking?.();
    this.parent?.setPropOverrides(this);
    this.parent = parent;
    this.startingValues = {};
    this.playback = undefined;
    this.tween.setValues({}, {});
    this.stopTracking =
      parent &&
      this.tween.subscribe((state) => {
        if (this.isConnected && this.parent === parent) {
          parent.setPropOverrides(this, state);
        }
      });
  }
}
