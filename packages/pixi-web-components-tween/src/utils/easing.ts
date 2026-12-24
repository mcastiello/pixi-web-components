import { gsap } from 'gsap';
import { Easing, type EaseFunction } from '../types/index.js';

const families: Array<[Easing, string]> = [
  [Easing.PowerOneIn, 'power1'],
  [Easing.PowerTwoIn, 'power2'],
  [Easing.PowerThreeIn, 'power3'],
  [Easing.PowerFourIn, 'power4'],
  [Easing.BackIn, 'back'],
  [Easing.ElasticIn, 'elastic'],
  [Easing.BounceIn, 'bounce'],
  [Easing.CircIn, 'circ'],
  [Easing.CubicIn, 'power2'],
  [Easing.ExpoIn, 'expo'],
  [Easing.QuadIn, 'power1'],
  [Easing.QuartIn, 'power3'],
  [Easing.QuintIn, 'power4'],
  [Easing.SineIn, 'sine'],
  [Easing.StrongIn, 'power4'],
];
const defaults: Record<string, number[]> = {
  back: [1.7],
  elastic: [1, 0.3],
  steps: [10],
};
const easingNames = new Map<number, string>([
  [Easing.Linear, 'none'],
  [Easing.Steps, 'steps'],
]);
// Each family occupies three successive enum values in in, out, and in-out order.
for (const [first, family] of families) {
  ['in', 'out', 'inOut'].forEach((direction, index) => {
    easingNames.set(first + index, family + '.' + direction);
  });
}

/** Resolves a named or enumerated easing curve with optional GSAP parameters. */
export function resolveEasing(
  easing: Easing | string,
  parameters?: string,
): EaseFunction {
  const resolved =
    typeof easing === 'string'
      ? Object.entries(Easing).find(([name, value]) => {
          return (
            typeof value === 'number' &&
            name.toLowerCase() === easing.toLowerCase()
          );
        })?.[1]
      : easing;
  const name =
    typeof resolved === 'number' ? easingNames.get(resolved) : undefined;
  if (!name) {
    return (progress) => {
      return progress;
    };
  }
  const family = name.split('.')[0];
  const options = defaults[family];
  if (!options) {
    return gsap.parseEase(name);
  }
  const supplied =
    parameters === undefined ? [] : String(parameters).split(',');
  const args = options.map((fallback, index) => {
    const parameter = supplied[index]?.trim();
    const value = parameter ? Number(parameter) : NaN;
    return Number.isFinite(value) ? value : fallback;
  });
  return gsap.parseEase(name + '(' + args.join(',') + ')');
}
