import { NoiseFilter as NativeNoiseFilter } from 'pixi.js';
import { PixiFilter, type PixiFilterOptions } from './pixi-filter.js';

import type { NoiseFilterProps } from '../props/index.js';

/** Adds seeded noise to the parent display object. */
export class NoiseFilter extends PixiFilter<
  NativeNoiseFilter,
  NoiseFilterProps & PixiFilterOptions<NativeNoiseFilter>
> {
  readonly #seed = Math.random();

  /** Reuses the supplied native filter or creates the element's default filter. */
  protected createFilter(): NativeNoiseFilter {
    return this.props.item ?? new NativeNoiseFilter();
  }

  /** Applies options specific to this native filter. */
  protected applyFilterOptions(filter: NativeNoiseFilter): void {
    filter.noise = this.value('noise', 0.5) ?? 0.5;
    filter.seed = this.value('seed', this.#seed) ?? this.#seed;
  }
}
