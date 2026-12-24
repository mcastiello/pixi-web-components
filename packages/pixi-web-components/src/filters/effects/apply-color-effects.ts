import type { ColorMatrixFilter } from 'pixi.js';
import { EffectType, type EffectValue } from '../../types/index.js';

type ApplyEffect = (filter: ColorMatrixFilter, multiply: boolean, parameters: number[]) => void;

const effectOperations: Record<EffectType, ApplyEffect> = {
  [EffectType.BlackAndWhite]: (filter, multiply) => filter.blackAndWhite(multiply),
  [EffectType.Brightness]: (filter, multiply, [amount = 0.5]) => filter.brightness(amount, multiply),
  [EffectType.Browni]: (filter, multiply) => filter.browni(multiply),
  [EffectType.ColorTone]: (filter, multiply, parameters) => {
    const [desaturation = 0.2, tone = 0.15, light = 0xffe580, dark = 0x338000] = parameters;
    filter.colorTone(desaturation, tone, light, dark, multiply);
  },
  [EffectType.Contrast]: (filter, multiply, [amount = 0.5]) => filter.contrast(amount, multiply),
  [EffectType.Desaturate]: (filter) => filter.desaturate(),
  [EffectType.GreyScale]: (filter, multiply, [amount = 0.5]) => filter.greyscale(amount, multiply),
  [EffectType.Hue]: (filter, multiply, [rotation = 0]) => filter.hue(rotation, multiply),
  [EffectType.Kodachrome]: (filter, multiply) => filter.kodachrome(multiply),
  [EffectType.Lsd]: (filter, multiply) => filter.lsd(multiply),
  [EffectType.Negative]: (filter, multiply) => filter.negative(multiply),
  [EffectType.Night]: (filter, multiply, [amount = 0.5]) => filter.night(amount, multiply),
  [EffectType.Polaroid]: (filter, multiply) => filter.polaroid(multiply),
  [EffectType.Predator]: (filter, multiply, [amount = 0.5]) => filter.predator(amount, multiply),
  [EffectType.Saturate]: (filter, multiply, [amount = 0.5]) => filter.saturate(amount, multiply),
  [EffectType.Sepia]: (filter, multiply) => filter.sepia(multiply),
  [EffectType.Technicolor]: (filter, multiply) => filter.technicolor(multiply),
  [EffectType.ToBGR]: (filter, multiply) => filter.toBGR(multiply),
  [EffectType.Vintage]: (filter, multiply) => filter.vintage(multiply),
};

/** Rebuilds the color matrix from enabled effects in registration order. */
export function applyColorEffects(filter: ColorMatrixFilter, effects: Iterable<EffectValue>): void {
  // Start with an identity matrix so updates don't accumulate effects from earlier frames.
  filter.reset();
  for (const { effect, enabled = true, multiply = true, params = [] } of effects) {
    if (!enabled || effect === undefined || !Object.hasOwn(effectOperations, effect)) continue;
    effectOperations[effect](filter, multiply, params);
  }
}
