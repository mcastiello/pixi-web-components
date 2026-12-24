import { PixiTween } from './components/pixi-tween.js';

export { PixiTween };
export { TweenContext } from './contexts/tween-context.js';
export {
  Easing,
  TweenDirection,
  TweenEvent,
  TweenState,
} from './types/index.js';
export type {
  TweenComponentProps,
  TweenContextType,
  TweenControls,
  TweenData,
  TweenProps,
} from './types/index.js';
export { createTweenAnimation } from './utils/create-tween-animation.js';

/** Registers the tween custom element once in the supplied registry. */
export function initialiseTweenTags(registry = globalThis.customElements) {
  if (registry && !registry.get('pixi-tween')) {
    registry.define('pixi-tween', PixiTween);
  }
}

initialiseTweenTags();

declare global {
  interface HTMLElementTagNameMap {
    'pixi-tween': PixiTween;
  }
}
