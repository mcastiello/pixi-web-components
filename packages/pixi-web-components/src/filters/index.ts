import { PixiFilter } from './pixi-filter.js';
import { AlphaFilter } from './alpha-filter.js';
import { BlurFilter } from './blur-filter.js';
import { ColorMatrixFilter } from './color-matrix-filter.js';
import { FXAAFilter } from './fxaa-filter.js';
import { NoiseFilter } from './noise-filter.js';
import { effectTags } from './effects/index.js';

export * from './pixi-filter.js';
export * from './alpha-filter.js';
export * from './blur-filter.js';
export * from './color-matrix-filter.js';
export * from './fxaa-filter.js';
export * from './noise-filter.js';
export * from './effects/index.js';

export const filterTags = {
  'pixi-filter': PixiFilter,
  'pixi-alpha-filter': AlphaFilter,
  'pixi-blur-filter': BlurFilter,
  'pixi-color-matrix-filter': ColorMatrixFilter,
  'pixi-fxaa-filter': FXAAFilter,
  'pixi-noise-filter': NoiseFilter,
  ...effectTags,
} as const;

declare global {
  interface HTMLElementTagNameMap {
    'pixi-filter': PixiFilter;
    'pixi-alpha-filter': AlphaFilter;
    'pixi-blur-filter': BlurFilter;
    'pixi-color-matrix-filter': ColorMatrixFilter;
    'pixi-fxaa-filter': FXAAFilter;
    'pixi-noise-filter': NoiseFilter;
  }
}
