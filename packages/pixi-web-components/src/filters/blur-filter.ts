import { BlurFilter as NativeBlurFilter } from 'pixi.js';
import { PixiFilter, type PixiFilterOptions } from './pixi-filter.js';

import type { BlurFilterProps } from '../props/index.js';

/** Applies a configurable blur to the parent display object. */
export class BlurFilter extends PixiFilter<
  NativeBlurFilter,
  BlurFilterProps & PixiFilterOptions<NativeBlurFilter>
> {
  /** Reuses the supplied native filter or creates the element's default filter. */
  protected createFilter(): NativeBlurFilter {
    return this.props.item ?? new NativeBlurFilter({ legacy: true });
  }

  /** Applies options specific to this native filter. */
  protected applyFilterOptions(filter: NativeBlurFilter): void {
    const blur = this.value('blur', 2) ?? 2;
    filter.strengthX = this.value('blurX', blur) ?? blur;
    filter.strengthY = this.value('blurY', blur) ?? blur;
    filter.quality = this.value('quality', 1) ?? 1;
    filter.repeatEdgePixels = this.value('repeatEdgePixels', false) ?? false;
  }
}
