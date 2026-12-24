import AlphaFilterExample from '../src/examples/alpha-filter-example.js';
import BlurFilterExample from '../src/examples/blur-filter-example.js';
import ColorMatrixFilterExample from '../src/examples/color-matrix-filter-example.js';
import FXAAFilterExample from '../src/examples/fxaa-filter-example.js';
import NoiseFilterExample from '../src/examples/noise-filter-example.js';

export default { title: 'Filters' };

export const AlphaFilter = {
  args: { enabled: true },
  render: (args) => AlphaFilterExample(args),
};

export const BlurFilter = {
  args: { enabled: true },
  render: (args) => BlurFilterExample(args),
};

export const ColorMatrixFilter = {
  args: { enabled: true },
  render: (args) => ColorMatrixFilterExample(args),
};

export const FXAAFilter = {
  args: { enabled: true },
  render: (args) => FXAAFilterExample(args),
};

export const NoiseFilter = {
  render: () => NoiseFilterExample(),
};
