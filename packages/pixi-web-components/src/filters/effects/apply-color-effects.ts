import type { ColorMatrixFilter } from 'pixi.js';
import { EffectType, type EffectValue } from '../../types/index.js';

type ApplyEffect = (
  filter: ColorMatrixFilter,
  multiply: boolean,
  parameters: number[],
) => void;

const effectOperations: Record<EffectType, ApplyEffect> = {
  [EffectType.BlackAndWhite]: (filter, multiply) => {
    return filter.blackAndWhite(multiply);
  },
  [EffectType.Brightness]: (filter, multiply, [amount = 0.5]) => {
    return filter.brightness(amount, multiply);
  },
  [EffectType.Browni]: (filter, multiply) => {
    return filter.browni(multiply);
  },
  [EffectType.ColorTone]: (filter, multiply, parameters) => {
    const [desaturation = 0.2, tone = 0.15, light = 0xffe580, dark = 0x338000] =
      parameters;
    filter.colorTone(desaturation, tone, light, dark, multiply);
  },
  [EffectType.Contrast]: (filter, multiply, [amount = 0.5]) => {
    return filter.contrast(amount, multiply);
  },
  [EffectType.Desaturate]: (filter) => {
    return filter.desaturate();
  },
  [EffectType.GreyScale]: (filter, multiply, [amount = 0.5]) => {
    return filter.greyscale(amount, multiply);
  },
  [EffectType.Hue]: (filter, multiply, [rotation = 0]) => {
    return filter.hue(rotation, multiply);
  },
  [EffectType.Kodachrome]: (filter, multiply) => {
    return filter.kodachrome(multiply);
  },
  [EffectType.Lsd]: (filter, multiply) => {
    return filter.lsd(multiply);
  },
  [EffectType.Negative]: (filter, multiply) => {
    return filter.negative(multiply);
  },
  [EffectType.Night]: (filter, multiply, [amount = 0.5]) => {
    return filter.night(amount, multiply);
  },
  [EffectType.Polaroid]: (filter, multiply) => {
    return filter.polaroid(multiply);
  },
  [EffectType.Predator]: (filter, multiply, [amount = 0.5]) => {
    return filter.predator(amount, multiply);
  },
  [EffectType.Saturate]: (filter, multiply, [amount = 0.5]) => {
    return filter.saturate(amount, multiply);
  },
  [EffectType.Sepia]: (filter, multiply) => {
    return filter.sepia(multiply);
  },
  [EffectType.Technicolor]: (filter, multiply) => {
    return filter.technicolor(multiply);
  },
  [EffectType.ToBGR]: (filter, multiply) => {
    return filter.toBGR(multiply);
  },
  [EffectType.Vintage]: (filter, multiply) => {
    return filter.vintage(multiply);
  },
};

/** Rebuilds the color matrix from enabled effects in registration order. */
export function applyColorEffects(
  filter: ColorMatrixFilter,
  effects: Iterable<EffectValue>,
): void {
  // Start with an identity matrix so updates don't accumulate effects from
  // earlier frames.
  filter.reset();
  for (const {
    effect,
    enabled = true,
    multiply = true,
    params = [],
  } of effects) {
    if (
      !enabled ||
      effect === undefined ||
      !Object.hasOwn(effectOperations, effect)
    ) {
      continue;
    }
    effectOperations[effect](filter, multiply, params);
  }
}
