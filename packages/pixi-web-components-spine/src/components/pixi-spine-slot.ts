import type { Slot } from '@esotericsoftware/spine-core';
import type { Spine } from '@esotericsoftware/spine-pixi-v8';
import {
  ParentContext,
  PixiBaseComponent,
  type PixiContext,
} from '@mcastiello/pixi-web-components';
import { Container } from 'pixi.js';
import type { PixiSpineSlotProps } from '../props/index.js';
import { getSpineElement, spineChangeEvent } from '../spine-context.js';
import type { PixiSpine } from './pixi-spine.js';

/** Mounts child Pixi content in a named or indexed slot on the enclosing Spine rig. */
export class PixiSpineSlot extends PixiBaseComponent<
  Partial<PixiSpineSlotProps>
> {
  readonly element = new Container();
  private slotContext?: ParentContext;
  private source?: PixiSpine;
  private attachment?: {
    spine: Spine;
    slot: Slot;
    followAttachmentTimeline: boolean;
    followSlotColor: boolean;
  };

  /** Gives slot children their own native Pixi parent. */
  protected contextForChildren(context: PixiContext): PixiContext {
    this.slotContext = new ParentContext(
      context.rendering.canvas,
      this.element,
    );
    return { ...super.contextForChildren(context), parent: this.slotContext };
  }

  /** Propagates current slot bounds to child scene elements. */
  sceneMeasure() {
    const parent = this.incomingContext?.parent;
    this.slotContext?.measure(
      this.element,
      parent?.width ?? 0,
      parent?.height ?? 0,
    );
  }

  /** Detaches slot content and unsubscribes from rig changes. */
  disconnectedCallback() {
    this.setSource(undefined);
    this.detachSlot();
    this.slotContext = undefined;
    super.disconnectedCallback();
  }

  /** Resolves the current rig and reconciles the configured slot. */
  protected applyProps() {
    if (!this.isConnected) {
      return;
    }
    this.setSource(getSpineElement(this));
    this.attachSlot();
  }

  /** Listens for rig replacements on the nearest Spine element. */
  private setSource(source: PixiSpine | undefined) {
    if (source === this.source) {
      return;
    }
    this.source?.removeEventListener(spineChangeEvent, this.attachSlot);
    this.source = source;
    this.source?.addEventListener(spineChangeEvent, this.attachSlot);
  }

  /** Attaches the element's native content when the rig or slot settings changed. */
  private attachSlot = () => {
    const spine = this.source?.spine;
    const slot = this.resolveSlot(spine);
    const followAttachmentTimeline =
      this.value('followAttachmentTimeline', false) ?? false;
    const followSlotColor = this.value('followSlotColor', false) ?? false;
    const attachment = this.attachment;
    if (
      attachment &&
      spine === attachment.spine &&
      slot === attachment.slot &&
      followAttachmentTimeline === attachment.followAttachmentTimeline &&
      followSlotColor === attachment.followSlotColor
    ) {
      return;
    }

    this.detachSlot();
    if (!spine || !slot) {
      return;
    }
    this.attachment = {
      spine,
      slot,
      followAttachmentTimeline,
      followSlotColor,
    };
    spine.addSlotObject(slot, this.element, {
      followAttachmentTimeline,
      followSlotColor,
    });
    spine.update(0);
    this.sceneMeasure();
    this.context?.rendering?.update();
  };

  /** Looks up a slot by index or name on an active rig. */
  private resolveSlot(spine?: Spine) {
    if (!spine || spine.destroyed) {
      return undefined;
    }
    const slot = this.value('slot');
    if (slot === undefined) {
      return undefined;
    }
    return typeof slot === 'number'
      ? spine.skeleton.slots[slot]
      : spine.skeleton.findSlot(slot);
  }

  /** Removes the current attachment if the native rig still owns this element. */
  private detachSlot() {
    const attachment = this.attachment;
    this.attachment = undefined;
    if (
      !attachment ||
      attachment.spine.destroyed ||
      attachment.spine.getSlotObject(attachment.slot) !== this.element
    ) {
      return;
    }
    attachment.spine.removeSlotObject(attachment.slot);
    attachment.spine.update(0);
    this.context?.rendering?.update();
  }
}
