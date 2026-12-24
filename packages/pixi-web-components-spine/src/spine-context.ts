import type { Spine } from '@esotericsoftware/spine-pixi-v8';
import type { PixiSpine } from './components/pixi-spine.js';

export const spineChangeEvent = 'pixi-spine-change';

/** Resolves the closest Spine component, including across a shadow root. */
export function getSpineElement(element: Element): PixiSpine | undefined {
  let ancestor: Element | null = element;
  while (ancestor) {
    if (ancestor.localName === 'pixi-spine') {
      return ancestor as PixiSpine;
    }
    const root = ancestor.getRootNode();
    ancestor =
      ancestor.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return undefined;
}

/** Returns the runtime rig available to this element. */
export function getSpine(element: Element): Spine | undefined {
  return getSpineElement(element)?.spine;
}
