import { type Bone, Skin, type Slot } from '@esotericsoftware/spine-core';
import {
  SpineDebugRenderer,
  type Spine,
} from '@esotericsoftware/spine-pixi-v8';

import type { PixiSpineProps } from './props/index.js';

/**
 * Resolves the selected skins in composition order, skipping names absent from
 * the current asset.
 */
function resolveSkin(
  spine: Spine,
  primary: string | undefined,
  names: readonly string[] | undefined,
) {
  const { data } = spine.skeleton;
  const selected: Skin[] = [];
  for (const name of [primary, ...(names ?? [])]) {
    const skin = name === undefined ? null : data.findSkin(name);
    if (skin) {
      selected.push(skin);
    }
  }
  if (selected.length < 2) {
    return selected[0] ?? null;
  }

  const composed = new Skin('composed');
  for (const skin of selected) {
    composed.addSkin(skin);
  }
  return composed;
}

type BonePosition = { x: number; y: number };
type BoneOverride = { baseline: BonePosition; applied: BonePosition };
type SlotAttachment = Slot['appliedPose']['attachment'];
type AttachmentOverride = {
  attachment: SlotAttachment;
  sequenceIndex: number;
  deform: number[];
  applied: SlotAttachment;
};

/**
 * Applies controlled attachments to the visible pose after animation timelines
 * have run.
 */
function applySlotOverrides(
  spine: Spine,
  attachments: PixiSpineProps['attachments'],
  slotOverrides: Map<Slot, AttachmentOverride>,
) {
  for (const [name, attachmentName] of Object.entries(attachments ?? {})) {
    const slot = spine.skeleton.findSlot(name);
    if (!slot) {
      continue;
    }
    const attachment =
      attachmentName === null
        ? null
        : spine.skeleton.getAttachment(slot.data.index, attachmentName);
    if (attachmentName !== null && !attachment) {
      continue;
    }
    const pose = slot.appliedPose;
    const previous = slotOverrides.get(slot);
    if (previous && pose.attachment === previous.applied) {
      previous.applied = attachment;
    } else {
      slotOverrides.set(slot, {
        attachment: pose.attachment,
        sequenceIndex: pose.sequenceIndex,
        deform: [...pose.deform],
        applied: attachment,
      });
    }
    pose.setAttachment(attachment);
  }
}

/** Overrides animated bone positions while retaining the last uncontrolled position. */
function applyBoneOverrides(
  spine: Spine,
  bones: PixiSpineProps['bones'],
  boneOverrides: Map<Bone, BoneOverride>,
) {
  for (const [name, position] of Object.entries(bones ?? {})) {
    const bone = spine.skeleton.findBone(name);
    if (!bone) {
      continue;
    }
    const previous = boneOverrides.get(bone);
    const { x, y } = bone.pose;
    // The applied pose can alias the animation pose. Preserve the last position
    // that was not set by this override.
    const baseline =
      previous && x === previous.applied.x && y === previous.applied.y
        ? previous.baseline
        : { x, y };
    spine.setBonePosition(bone, position);
    const applied = { x: bone.appliedPose.x, y: bone.appliedPose.y };
    bone.pose.x = applied.x;
    bone.pose.y = applied.y;
    boneOverrides.set(bone, { baseline, applied });
  }
}

/** Restores only the properties previously overridden by the element. */
function restoreOverrides(
  slotOverrides: Map<Slot, AttachmentOverride>,
  boneOverrides: Map<Bone, BoneOverride>,
) {
  for (const [slot, previous] of slotOverrides) {
    const pose = slot.appliedPose;
    if (pose.attachment === previous.applied) {
      pose.setAttachment(previous.attachment);
      pose.sequenceIndex = previous.sequenceIndex;
      pose.deform.splice(0, pose.deform.length, ...previous.deform);
    }
  }
  for (const [bone, { baseline, applied }] of boneOverrides) {
    if (bone.pose.x === applied.x && bone.pose.y === applied.y) {
      bone.pose.x = baseline.x;
      bone.pose.y = baseline.y;
    }
  }
}

/**
 * Installs pose hooks that read current options without replacing existing
 * native hooks.
 */
function installPoseHooks(spine: Spine, readProps: () => PixiSpineProps) {
  const before = spine.beforeUpdateWorldTransforms;
  const after = spine.afterUpdateWorldTransforms;
  const slots = new Map<Slot, AttachmentOverride>();
  const bones = new Map<Bone, BoneOverride>();

  /** Applies overrides before Spine recalculates world transforms. */
  const apply = (instance: Spine) => {
    before.call(instance, instance);
    readProps().onBeforeUpdateWorldTransforms?.(instance);
    const { attachments, bones: bonePositions } = readProps();
    applySlotOverrides(instance, attachments, slots);
    applyBoneOverrides(instance, bonePositions, bones);
  };

  /** Notifies listeners after Spine recalculates world transforms. */
  const notify = (instance: Spine) => {
    after.call(instance, instance);
    readProps().onAfterUpdateWorldTransforms?.(instance);
  };

  spine.beforeUpdateWorldTransforms = apply;
  spine.afterUpdateWorldTransforms = notify;
  return /** Restores hooks and pose values that still belong to this configuration. */ () => {
    if (spine.beforeUpdateWorldTransforms === apply) {
      spine.beforeUpdateWorldTransforms = before;
    }
    if (spine.afterUpdateWorldTransforms === notify) {
      spine.afterUpdateWorldTransforms = after;
    }
    restoreOverrides(slots, bones);
  };
}

/** Reports whether options require the pose hooks to stay installed. */
function hasPoseCallbacks(props: PixiSpineProps) {
  return Boolean(
    props.onBeforeUpdateWorldTransforms || props.onAfterUpdateWorldTransforms,
  );
}

/** Applies skin, attachment, bone, and rendering changes to one live rig. */
export function createSpineRig(spine: Spine) {
  let current: Partial<PixiSpineProps> = {};
  let skinKey: string | undefined;
  let overridesKey: string | undefined;
  let removeHooks: (() => void) | undefined;

  return /** Updates one rig without disturbing unchanged pose hooks. */ (
    values: PixiSpineProps,
  ) => {
    const { skin, skins, attachments, bones, debug, boundsProvider } = values;
    const nextSkinKey = JSON.stringify([skin, skins]);
    const nextOverridesKey = JSON.stringify([attachments, bones]);
    const poseChanged = nextSkinKey !== skinKey;
    const hasCallbacks = hasPoseCallbacks(values);
    const callbackChanged = hasPoseCallbacks(current) !== hasCallbacks;
    const hooksChanged =
      poseChanged || nextOverridesKey !== overridesKey || callbackChanged;
    const renderOptionsChanged =
      debug !== current.debug || boundsProvider !== current.boundsProvider;
    current = values;

    if (renderOptionsChanged) {
      spine.boundsProvider = boundsProvider;
      spine.debug =
        debug === true ? new SpineDebugRenderer() : debug || undefined;
    }
    if (hooksChanged) {
      removeHooks?.();
    }
    if (poseChanged) {
      skinKey = nextSkinKey;
      spine.skeleton.setSkin(resolveSkin(spine, skin, skins));
      spine.skeleton.setupPoseSlots();
    }
    if (hooksChanged) {
      overridesKey = nextOverridesKey;
      removeHooks =
        attachments || bones || hasCallbacks
          ? installPoseHooks(spine, () => {
              return current;
            })
          : undefined;
    }
    return hooksChanged || renderOptionsChanged;
  };
}
