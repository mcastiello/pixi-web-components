import {
  AnimationStateData,
  type TrackEntry,
} from '@esotericsoftware/spine-core';
import type { Spine } from '@esotericsoftware/spine-pixi-v8';

import type {
  PixiSpineMix,
  PixiSpineTrack,
  PixiSpineTrackEntry,
} from './props/index.js';

/** Applies the options that belong to a particular native animation entry. */
function configureEntry(
  entry: TrackEntry,
  config: PixiSpineTrackEntry,
  queued: boolean,
) {
  if (config.timeScale !== undefined) {
    entry.timeScale = config.timeScale;
  }
  if (config.alpha !== undefined) {
    entry.alpha = config.alpha;
  }
  if (config.reverse !== undefined) {
    entry.reverse = config.reverse;
  }
  if (config.animation !== null && config.mixDuration !== undefined) {
    if (queued) {
      entry.setMixDuration(config.mixDuration, config.delay ?? 0);
    } else {
      entry.mixDuration = config.mixDuration;
    }
  }
}

/**
 * Sets or queues a named animation or an empty entry that mixes back to the
 * setup pose.
 */
function applyEntry(
  spine: Spine,
  index: number,
  config: PixiSpineTrackEntry,
  queued: boolean,
) {
  if (config.animation === null) {
    const duration = config.mixDuration ?? spine.state.data.defaultMix;
    const entry = queued
      ? spine.state.addEmptyAnimation(index, duration, config.delay)
      : spine.state.setEmptyAnimation(index, duration);
    configureEntry(entry, config, queued);
    return;
  }

  const animation = spine.skeleton.data.findAnimation(config.animation);
  if (!animation) {
    if (!queued) {
      spine.state.clearTrack(index);
    }
    return;
  }
  const entry = queued
    ? spine.state.addAnimation(index, animation, config.loop, config.delay)
    : spine.state.setAnimation(index, animation, config.loop);
  configureEntry(entry, config, queued);
}

/**
 * Compares declared animation options independently of object identity and
 * property order.
 */
function entryKey(entry: PixiSpineTrackEntry) {
  return [
    entry.animation,
    entry.loop,
    entry.delay,
    entry.mixDuration,
    entry.timeScale,
    entry.alpha,
    entry.reverse,
  ];
}

/**
 * Reconciles only managed track indices and preserves native tracks created
 * through the instance.
 */
function reconcileTracks(
  spine: Spine,
  previous: Map<number, string>,
  tracks: readonly PixiSpineTrack[],
) {
  const next = new Map<number, PixiSpineTrack>();
  for (const track of tracks) {
    if (Number.isInteger(track.index) && track.index >= 0) {
      next.set(track.index, track);
    }
  }
  let changed = false;
  let removed = false;
  for (const index of previous.keys()) {
    if (!next.has(index)) {
      spine.state.clearTrack(index);
      previous.delete(index);
      changed = true;
      removed = true;
    }
  }
  for (const [index, track] of next) {
    const key = JSON.stringify([
      entryKey(track),
      track.queue?.map(entryKey) ?? [],
    ]);
    if (previous.get(index) === key) {
      continue;
    }
    applyEntry(spine, index, track, false);
    for (const entry of track.queue ?? []) {
      applyEntry(spine, index, entry, true);
    }
    previous.set(index, key);
    changed = true;
  }
  if (removed || (changed && !spine.state.tracks.some(Boolean))) {
    spine.skeleton.setupPose();
  }
  return changed;
}

/**
 * Copies the native mix data so one component can customize it without changing
 * a shared rig asset.
 */
function configureMixes(
  original: AnimationStateData,
  defaultMix?: number,
  mixes?: readonly PixiSpineMix[],
) {
  const configured = new AnimationStateData(original.skeletonData);
  configured.defaultMix = defaultMix ?? original.defaultMix;
  Object.assign(configured.animationToMixTime, original.animationToMixTime);
  for (const mix of mixes ?? []) {
    const from = configured.skeletonData.findAnimation(mix.from);
    const to = configured.skeletonData.findAnimation(mix.to);
    if (from && to) {
      configured.setMix(from, to, mix.duration);
    }
  }
  return configured;
}

/** Applies mixes and reconciles managed tracks on one native rig. */
export function createSpinePlayback(spine: Spine) {
  const managedTracks = new Map<number, string>();
  let mixKey: string | undefined;
  let originalMixes: AnimationStateData | undefined;
  let configuredMixes: AnimationStateData | undefined;

  return /** Reconciles the declared mixes and playlists with the live runtime. */ (
    tracks: readonly PixiSpineTrack[],
    defaultMix?: number,
    mixes?: readonly PixiSpineMix[],
  ) => {
    const nextMixKey = JSON.stringify([defaultMix, mixes]);
    if (mixKey !== nextMixKey) {
      // Only restore the previous mix data if the component still owns the live
      // setting.
      if (
        configuredMixes &&
        originalMixes &&
        spine.state.data === configuredMixes
      ) {
        spine.state.data = originalMixes;
      }
      originalMixes = spine.state.data;
      configuredMixes = undefined;
      mixKey = nextMixKey;
      if (defaultMix !== undefined || mixes !== undefined) {
        configuredMixes = configureMixes(originalMixes, defaultMix, mixes);
        spine.state.data = configuredMixes;
      }
    }
    return reconcileTracks(spine, managedTracks, tracks);
  };
}
