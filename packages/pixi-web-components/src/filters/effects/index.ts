import { PixiBaseComponent } from '../../components/pixi-base-component.js';
import type { EffectContext } from '../../contexts/index.js';
import { EffectType } from '../../types/index.js';

import type {
  AmountValueEffect,
  ColorToneProps,
  EffectProps,
  HueEffectProps,
} from '../../props/index.js';

let nextEffectId = 0;

/** Registers a color-matrix step for the lifetime of this element. */
export abstract class PixiEffect<
  Props extends EffectProps = EffectProps,
> extends PixiBaseComponent<Props> {
  protected abstract readonly effect: EffectType;
  readonly #id = String(nextEffectId++);
  #scope?: EffectContext;
  #previous?: { enabled: boolean; multiply: boolean; params: number[] };

  /** Returns the inputs for the selected color-matrix operation. */
  protected parameters(): number[] {
    return [];
  }

  /** Publishes an effect only when its configuration changes. */
  protected applyProps(): void {
    const scope = this.context?.effect;
    if (scope !== this.#scope) {
      this.#scope?.removeEffect(this.#id);
      this.#scope = scope;
      this.#previous = undefined;
    }
    if (!scope) {
      return;
    }

    const enabled = this.value('enabled', true) ?? true;
    const multiply = this.value('multiply', true) ?? true;
    const params = this.parameters();
    const previous = this.#previous;
    if (
      previous?.enabled === enabled &&
      previous.multiply === multiply &&
      params.every((value, index) => {
        return previous.params[index] === value;
      })
    ) {
      return;
    }

    this.#previous = { enabled, multiply, params };
    scope.updateEffect({
      id: this.#id,
      effect: this.effect,
      enabled,
      multiply,
      params,
    });
  }

  /** Removes the effect from its enclosing color matrix. */
  disconnectedCallback(): void {
    this.#scope?.removeEffect(this.#id);
    this.#scope = undefined;
    this.#previous = undefined;
    super.disconnectedCallback();
  }
}

/** Reads the shared strength option for an amount-based color effect. */
abstract class AmountEffect extends PixiEffect<AmountValueEffect> {
  /** Reads the amount used to apply the effect. */
  protected parameters(): number[] {
    return [this.value('amount', 0.5) ?? 0.5];
  }
}

/** Converts colors to black and white. */
export class BlackAndWhiteEffect extends PixiEffect {
  protected readonly effect = EffectType.BlackAndWhite;
}

/** Adjusts the brightness of a color matrix. */
export class BrightnessEffect extends AmountEffect {
  protected readonly effect = EffectType.Brightness;
}

/** Applies Pixi's Browni color grade. */
export class BrowniEffect extends PixiEffect {
  protected readonly effect = EffectType.Browni;
}

/** Maps dark and light tones to configurable colors. */
export class ColorToneEffect extends PixiEffect<ColorToneProps> {
  protected readonly effect = EffectType.ColorTone;
  /** Reads the desaturation, tone, and highlight and shadow colors. */
  protected parameters(): number[] {
    return [
      this.value('desaturation', 0.2) ?? 0.2,
      this.value('toned', 0.15) ?? 0.15,
      this.value('lightColor', 0xffe580) ?? 0xffe580,
      this.value('darkColor', 0x338000) ?? 0x338000,
    ];
  }
}

/** Changes the contrast between light and dark colors. */
export class ContrastEffect extends AmountEffect {
  protected readonly effect = EffectType.Contrast;
}

/** Removes saturation from the colors. */
export class DesaturateEffect extends PixiEffect {
  protected readonly effect = EffectType.Desaturate;
}

/** Blends the colors towards grayscale. */
export class GreyScaleEffect extends AmountEffect {
  protected readonly effect = EffectType.GreyScale;
}

/** Rotates colors around the hue wheel. */
export class HueEffect extends PixiEffect<HueEffectProps> {
  protected readonly effect = EffectType.Hue;
  /** Reads the hue rotation angle in degrees. */
  protected parameters(): number[] {
    return [this.value('rotation', 0) ?? 0];
  }
}

/** Applies a color grade based on Kodachrome film. */
export class KodachromeEffect extends PixiEffect {
  protected readonly effect = EffectType.Kodachrome;
}

/** Applies Pixi's LSD color effect. */
export class LsdEffect extends PixiEffect {
  protected readonly effect = EffectType.Lsd;
}

/** Inverts the colors. */
export class NegativeEffect extends PixiEffect {
  protected readonly effect = EffectType.Negative;
}

/** Applies a night-vision color tint. */
export class NightEffect extends AmountEffect {
  protected readonly effect = EffectType.Night;
}

/** Applies a color grade based on Polaroid film. */
export class PolaroidEffect extends PixiEffect {
  protected readonly effect = EffectType.Polaroid;
}

/** Applies a thermal-style color effect. */
export class PredatorEffect extends AmountEffect {
  protected readonly effect = EffectType.Predator;
}

/** Changes the saturation of the colors. */
export class SaturateEffect extends AmountEffect {
  protected readonly effect = EffectType.Saturate;
}

/** Adds a sepia color tint. */
export class SepiaEffect extends PixiEffect {
  protected readonly effect = EffectType.Sepia;
}

/** Applies Pixi's Technicolor color grade. */
export class TechnicolorEffect extends PixiEffect {
  protected readonly effect = EffectType.Technicolor;
}

/** Swaps red and blue channels. */
export class ToBGREffect extends PixiEffect {
  protected readonly effect = EffectType.ToBGR;
}

/** Applies Pixi's vintage color grade. */
export class VintageEffect extends PixiEffect {
  protected readonly effect = EffectType.Vintage;
}

export const effectTags = {
  'pixi-black-and-white-effect': BlackAndWhiteEffect,
  'pixi-brightness-effect': BrightnessEffect,
  'pixi-browni-effect': BrowniEffect,
  'pixi-color-tone-effect': ColorToneEffect,
  'pixi-contrast-effect': ContrastEffect,
  'pixi-desaturate-effect': DesaturateEffect,
  'pixi-grey-scale-effect': GreyScaleEffect,
  'pixi-hue-effect': HueEffect,
  'pixi-kodachrome-effect': KodachromeEffect,
  'pixi-lsd-effect': LsdEffect,
  'pixi-negative-effect': NegativeEffect,
  'pixi-night-effect': NightEffect,
  'pixi-polaroid-effect': PolaroidEffect,
  'pixi-predator-effect': PredatorEffect,
  'pixi-saturate-effect': SaturateEffect,
  'pixi-sepia-effect': SepiaEffect,
  'pixi-technicolor-effect': TechnicolorEffect,
  'pixi-to-bgr-effect': ToBGREffect,
  'pixi-vintage-effect': VintageEffect,
} as const;

declare global {
  interface HTMLElementTagNameMap {
    'pixi-black-and-white-effect': BlackAndWhiteEffect;
    'pixi-brightness-effect': BrightnessEffect;
    'pixi-browni-effect': BrowniEffect;
    'pixi-color-tone-effect': ColorToneEffect;
    'pixi-contrast-effect': ContrastEffect;
    'pixi-desaturate-effect': DesaturateEffect;
    'pixi-grey-scale-effect': GreyScaleEffect;
    'pixi-hue-effect': HueEffect;
    'pixi-kodachrome-effect': KodachromeEffect;
    'pixi-lsd-effect': LsdEffect;
    'pixi-negative-effect': NegativeEffect;
    'pixi-night-effect': NightEffect;
    'pixi-polaroid-effect': PolaroidEffect;
    'pixi-predator-effect': PredatorEffect;
    'pixi-saturate-effect': SaturateEffect;
    'pixi-sepia-effect': SepiaEffect;
    'pixi-technicolor-effect': TechnicolorEffect;
    'pixi-to-bgr-effect': ToBGREffect;
    'pixi-vintage-effect': VintageEffect;
  }
}
