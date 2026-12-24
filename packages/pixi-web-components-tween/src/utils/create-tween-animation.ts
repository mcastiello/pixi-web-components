import type { PixiCanvas } from '@mcastiello/pixi-web-components';
import { TweenContext } from '../contexts/tween-context.js';
import { Easing, type TweenData, type TweenEvent } from '../types/index.js';

/** Creates a timeline using the canvas clock. Call disconnect() to release it. */
export function createTweenAnimation<T extends TweenData>(
  canvas: PixiCanvas,
  from: T,
  to: T,
  duration: number,
  ease: Easing | string = Easing.Linear,
  easeParams?: string,
  onEvent?: (event: TweenEvent) => void,
) {
  const tween = new TweenContext(from, to, duration, ease, easeParams, onEvent);
  tween.connect(canvas.context?.animation);
  return tween;
}
