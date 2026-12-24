import { ColorMatrixFilter as NativeColorMatrixFilter } from 'pixi.js';
import { EffectContext, type PixiContext } from '../contexts/index.js';
import type { EffectValue } from '../types/index.js';
import { PixiFilter, type PixiFilterOptions } from './pixi-filter.js';
import { applyColorEffects } from './effects/apply-color-effects.js';

export interface ColorMatrixFilterProps extends PixiFilterOptions<NativeColorMatrixFilter> {
  alpha?: number;
}

/**
 * Applies the effects declared inside this element as one native color-matrix
 * filter.
 */
export class ColorMatrixFilter extends PixiFilter<
  NativeColorMatrixFilter,
  ColorMatrixFilterProps
> {
  #effects?: EffectContext;
  #unsubscribe?: () => void;

  /**
   * Scopes effect declarations to this filter and observes changes in the
   * effect list.
   */
  protected contextForChildren(context: PixiContext): PixiContext {
    const parentContext = super.contextForChildren(context);
    const canvas = context.rendering.canvas;
    if (this.#effects?.canvas !== canvas) {
      this.#unsubscribe?.();
      this.#effects = new EffectContext(canvas);
      this.#unsubscribe = this.#effects.subscribe(({ effects }) => {
        this.#updateMatrix(effects.values());
        canvas.context?.rendering.update();
      });
    }
    return { ...parentContext, effect: this.#effects };
  }

  /** Reuses the supplied native filter or creates the element's default filter. */
  protected createFilter(): NativeColorMatrixFilter {
    return this.props.item ?? new NativeColorMatrixFilter();
  }

  /** Applies options specific to this native filter. */
  protected applyFilterOptions(filter: NativeColorMatrixFilter): void {
    filter.alpha = this.value('alpha', 1) ?? 1;
    this.#updateMatrix();
  }

  /** Rebuilds the native color matrix from the active effect list. */
  #updateMatrix(
    effects: Iterable<EffectValue> = this.#effects?.state.effects.values() ??
      [],
  ): void {
    if (this.element) {
      applyColorEffects(this.element, effects);
    }
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = undefined;
    this.#effects = undefined;
    super.disconnectedCallback();
  }
}
