import { AlphaFilter as NativeAlphaFilter } from 'pixi.js';
import { PixiFilter, type PixiFilterOptions } from './pixi-filter.js';

import type { AlphaFilterProps } from '../props/index.js';

/** Changes the opacity of an entire filtered display object. */
export class AlphaFilter extends PixiFilter<
  NativeAlphaFilter,
  AlphaFilterProps & PixiFilterOptions<NativeAlphaFilter>
> {
  /** Reuses the supplied native filter or creates the element's default filter. */
  protected createFilter(): NativeAlphaFilter {
    return this.props.item ?? new NativeAlphaFilter();
  }

  /** Applies options specific to this native filter. */
  protected applyFilterOptions(filter: NativeAlphaFilter): void {
    filter.alpha = this.value('alpha', 1) ?? 1;
  }
}
