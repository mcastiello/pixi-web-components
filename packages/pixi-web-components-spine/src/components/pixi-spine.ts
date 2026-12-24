import type {
  AnimationStateListener,
  TrackEntry,
} from '@esotericsoftware/spine-core';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import {
  PixiDisplayObject,
  type PixiContext,
} from '@mcastiello/pixi-web-components';
import { Container, type Ticker } from 'pixi.js';
import type { PixiSpineProps } from '../props/index.js';
import { readSpineData, resolveSpineAsset } from '../spine-assets.js';
import { spineChangeEvent } from '../spine-context.js';
import { createSpinePlayback } from '../spine-playback.js';
import { createSpineRig } from '../spine-rig.js';

type SpineSource = {
  skeleton: unknown;
  atlas: unknown;
  scale: number;
  allowMissingRegions: boolean;
  darkTint: boolean | undefined;
  revision: PixiSpineProps['assetRevision'];
};

type LiveSpine = {
  instance: Spine;
  configureRig: ReturnType<typeof createSpineRig>;
  configurePlayback: ReturnType<typeof createSpinePlayback>;
};

enum TrackEvent {
  Start = 'start',
  Interrupt = 'interrupt',
  End = 'end',
  Dispose = 'dispose',
  Complete = 'complete',
}

/** Loads and controls a Spine rig inside a Pixi scene. */
export class PixiSpine extends PixiDisplayObject<Container, PixiSpineProps> {
  private live?: LiveSpine;
  private source?: SpineSource;
  private currentProps: PixiSpineProps = {};
  private stopSubscriptions?: () => void;
  private activeAnimation?: NonNullable<PixiSpine['context']>['animation'];
  private activeTexture?: NonNullable<PixiSpine['context']>['texture'];
  private activeTicker?: Ticker;
  private reconciling = false;
  private refreshQueued = false;

  /** Creates the native container that hosts the runtime rig. */
  constructor() {
    super(new Container());
  }

  /** Returns the current native Spine instance once its assets are loaded. */
  get spine() {
    return this.live?.instance;
  }

  /** Loads the runtime rig and starts tracking scene changes. */
  connectedCallback() {
    super.connectedCallback();
    this.applyProps();
  }

  /** Disposes the runtime rig and releases its scene subscriptions. */
  disconnectedCallback() {
    this.stopSubscriptions?.();
    this.stopSubscriptions = undefined;
    this.activeAnimation = undefined;
    this.activeTexture = undefined;
    this.setTicker(undefined);
    this.disposeSpine();
    this.source = undefined;
    super.disconnectedCallback();
  }

  /** Exposes this rig to nested slot elements. */
  protected contextForChildren(context: PixiContext): PixiContext {
    return { ...super.contextForChildren(context), spine: this };
  }

  /** Applies changed attributes and reconnects scene listeners when needed. */
  protected applyProps() {
    super.applyProps();
    if (!this.isConnected) {
      return;
    }

    this.reconcileSpine();
    this.subscribeToScene();
  }

  /** Tracks the canvas clock and refreshes the rig when its assets load. */
  private subscribeToScene() {
    const animation = this.context?.animation;
    const texture = this.context?.texture;
    if (animation === this.activeAnimation && texture === this.activeTexture) {
      return;
    }

    this.stopSubscriptions?.();
    this.activeAnimation = animation;
    this.activeTexture = texture;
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
        this.reconcileSpine();
        if (!this.activeTicker) {
          this.advance(elapsed);
        }
      },
    );
    const unsubscribeTexture = texture?.subscribe(({ resources }) => {
      if (this.isConnected && texture === this.context?.texture) {
        this.reconcileSpine(resources);
      }
    });
    this.stopSubscriptions = () => {
      unsubscribeAnimation?.();
      unsubscribeTexture?.();
    };
  }

  /** Reconciles the rig and defers changes made by user callbacks during an update. */
  private reconcileSpine(resources = this.context?.texture?.resources ?? {}) {
    if (this.reconciling) {
      // A readiness or animation listener can change props while a native rig
      // is being installed.
      if (!this.refreshQueued) {
        this.refreshQueued = true;
        queueMicrotask(() => {
          this.refreshQueued = false;
          if (this.isConnected) {
            this.reconcileSpine();
          }
        });
      }
      return;
    }
    this.reconciling = true;
    try {
      this.updateSpine(resources);
    } finally {
      this.reconciling = false;
    }
  }

  /**
   * Replaces a changed rig and applies render and animation options to the
   * active instance.
   */
  private updateSpine(resources: Record<string, unknown>) {
    const values = this.readSpineProps();
    this.currentProps = values;
    const sourceChanged = this.replaceSource(values, resources);
    const live = this.live;
    this.setTicker(live && !values.paused ? values.ticker : undefined);
    if (!live) {
      return;
    }

    this.configureSpine(live, values, sourceChanged);
  }

  /** Combines scalar attributes with the explicitly assigned JavaScript props. */
  private readSpineProps(): PixiSpineProps {
    return {
      ...this.effectiveProps,
      resource: this.value('resource'),
      atlas: this.value('atlas'),
      animation: this.value('animation'),
      trackIndex: this.value('trackIndex', 0),
      loop: this.value('loop', false),
      skin: this.value('skin'),
      speed: this.value('speed', 1),
      paused: this.value('paused', false),
      defaultMix: this.value('defaultMix'),
    };
  }

  /** Builds a rig only when its assets or construction options change. */
  private replaceSource(
    values: PixiSpineProps,
    resources: Record<string, unknown>,
  ) {
    const nextSource: SpineSource = {
      skeleton:
        values.skeletonData ?? resolveSpineAsset(values.resource, resources),
      atlas: resolveSpineAsset(values.atlas, resources),
      scale: this.value('skeletonScale', 1) ?? 1,
      allowMissingRegions: this.value('allowMissingRegions', false) ?? false,
      darkTint: this.value('darkTint'),
      revision: values.assetRevision,
    };
    const previous = this.source;
    const matchesSource =
      previous &&
      previous.skeleton === nextSource.skeleton &&
      previous.atlas === nextSource.atlas &&
      previous.scale === nextSource.scale &&
      previous.allowMissingRegions === nextSource.allowMissingRegions &&
      previous.darkTint === nextSource.darkTint &&
      previous.revision === nextSource.revision;
    if (matchesSource) {
      return false;
    }

    const { skeleton, atlas, scale, allowMissingRegions, darkTint } =
      nextSource;
    const data = readSpineData(skeleton, atlas, scale, allowMissingRegions);
    this.disposeSpine();
    this.source = nextSource;
    if (data) {
      const instance = new Spine({
        skeletonData: data,
        darkTint,
        autoUpdate: false,
      });
      this.element.addChildAt(instance, 0);
      this.bindAnimationEvents(instance);
      this.live = {
        instance,
        configureRig: createSpineRig(instance),
        configurePlayback: createSpinePlayback(instance),
      };
    }
    return true;
  }

  /** Reconciles the pose and managed animation tracks on the active rig. */
  private configureSpine(
    live: LiveSpine,
    values: PixiSpineProps,
    sourceChanged: boolean,
  ) {
    live.instance.state.timeScale = values.speed ?? 1;
    const tracks =
      values.tracks ??
      (values.animation
        ? [
            {
              index: values.trackIndex ?? 0,
              animation: values.animation,
              loop: values.loop,
            },
          ]
        : []);
    const rigChanged = live.configureRig(values);
    const tracksChanged = live.configurePlayback(
      tracks,
      values.defaultMix,
      values.mixes,
    );
    if (sourceChanged || rigChanged || tracksChanged) {
      if (live.instance.destroyed) {
        return;
      }
      live.instance.update(0);
      this.context?.rendering?.update();
    }
    if (sourceChanged && this.live === live) {
      this.dispatchEvent(
        new CustomEvent(spineChangeEvent, { detail: live.instance }),
      );
      values.onReady?.(live.instance);
      this.dispatchEvent(
        new CustomEvent('spine-ready', { detail: live.instance }),
      );
    }
  }

  /**
   * Forwards native track events to the latest property callbacks and DOM
   * listeners.
   */
  private bindAnimationEvents(spine: Spine) {
    const listeners: AnimationStateListener = {
      start: (entry) => {
        return this.emitTrack(
          TrackEvent.Start,
          entry,
          this.currentProps.onAnimationStart,
        );
      },
      interrupt: (entry) => {
        return this.emitTrack(
          TrackEvent.Interrupt,
          entry,
          this.currentProps.onAnimationInterrupt,
        );
      },
      end: (entry) => {
        return this.emitTrack(
          TrackEvent.End,
          entry,
          this.currentProps.onAnimationEnd,
        );
      },
      dispose: (entry) => {
        return this.emitTrack(
          TrackEvent.Dispose,
          entry,
          this.currentProps.onAnimationDispose,
        );
      },
      complete: (entry) => {
        return this.emitTrack(
          TrackEvent.Complete,
          entry,
          this.currentProps.onAnimationComplete,
        );
      },
      event: (entry, event) => {
        this.currentProps.onAnimationEvent?.(entry, event);
        this.dispatchEvent(
          new CustomEvent('animation-event', { detail: { entry, event } }),
        );
      },
    };
    spine.state.addListener(listeners);
  }

  /** Dispatches a native track entry through the configured callback and event. */
  private emitTrack(
    name: TrackEvent,
    entry: TrackEntry,
    callback?: (entry: TrackEntry) => void,
  ) {
    callback?.(entry);
    this.dispatchEvent(new CustomEvent('animation-' + name, { detail: entry }));
  }

  /** Transfers updates between the canvas clock and a supplied Pixi ticker. */
  private setTicker(ticker: Ticker | undefined) {
    if (ticker === this.activeTicker) {
      return;
    }
    this.activeTicker?.remove(this.advanceTicker);
    this.activeTicker = ticker;
    ticker?.add(this.advanceTicker);
  }

  /** Advances the rig using the external clock's frame time. */
  private advanceTicker = (ticker: Ticker) => {
    return this.advance(ticker.deltaMS);
  };

  /** Advances an active rig by milliseconds and marks the scene for redraw. */
  private advance(elapsedMilliseconds: number) {
    const spine = this.spine;
    const {
      paused,
      onBeforeUpdateWorldTransforms,
      onAfterUpdateWorldTransforms,
    } = this.currentProps;
    if (!spine || paused || spine.destroyed) {
      return;
    }
    if (
      spine.state.tracks.some(Boolean) ||
      spine.skeleton.constraints.length ||
      onBeforeUpdateWorldTransforms ||
      onAfterUpdateWorldTransforms
    ) {
      if (!spine.autoUpdate) {
        spine.update(elapsedMilliseconds * 0.001);
      }
      this.context?.rendering?.update();
    }
  }

  /** Releases a rig while keeping any DOM-managed slot content reusable. */
  private disposeSpine() {
    const instance = this.spine;
    if (!instance) {
      return;
    }
    this.live = undefined;
    this.dispatchEvent(new CustomEvent(spineChangeEvent));
    if (!instance.destroyed) {
      instance.removeSlotObjects();
      instance.destroy();
    }
    this.context?.rendering?.update();
  }
}
