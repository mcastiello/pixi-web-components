import { PixiSpine } from './components/pixi-spine.js';
import { PixiSpineSlot } from './components/pixi-spine-slot.js';

export { PixiSpine, PixiSpineSlot };
export { getSpine } from './spine-context.js';
export type {
  PixiSpineMix,
  PixiSpineProps,
  PixiSpineSlotProps,
  PixiSpineTrack,
  PixiSpineTrackEntry,
} from './props/index.js';
export type {
  Event as SpineAnimationEvent,
  SkeletonData,
  TrackEntry,
} from '@esotericsoftware/spine-core';
export {
  AABBRectangleBoundsProvider,
  SetupPoseBoundsProvider,
  SkinsAndAnimationBoundsProvider,
  Spine,
  SpineDebugRenderer,
} from '@esotericsoftware/spine-pixi-v8';
export type {
  ISpineDebugRenderer,
  SpineBoundsProvider,
} from '@esotericsoftware/spine-pixi-v8';

/** Registers the Spine and slot elements once in the supplied registry. */
export function initialiseSpineTags(registry = globalThis.customElements) {
  if (registry && !registry.get('pixi-spine')) {
    registry.define('pixi-spine', PixiSpine);
  }
  if (registry && !registry.get('pixi-spine-slot')) {
    registry.define('pixi-spine-slot', PixiSpineSlot);
  }
}

initialiseSpineTags();

declare global {
  interface HTMLElementTagNameMap {
    'pixi-spine': PixiSpine;
    'pixi-spine-slot': PixiSpineSlot;
  }
}
