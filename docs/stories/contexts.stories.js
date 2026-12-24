import AnimationContextExample from '../src/examples/animation-context-example.js';
import ImpactContextExample from '../src/examples/impact-context-example.js';
import ParentContextExample from '../src/examples/parent-context-example.js';
import PointerContextExample from '../src/examples/pointer-context-example.js';
import RenderingContextExample from '../src/examples/rendering-context-example.js';
import SpeedContextExample from '../src/examples/speed-context-example.js';

export default { title: 'Contexts' };

export const AnimationContext = {
  render: () => {
    return AnimationContextExample();
  },
};

export const ImpactContext = {
  render: () => {
    return ImpactContextExample({ height: 150 });
  },
};

export const ParentContext = {
  render: () => {
    return ParentContextExample();
  },
};

export const PointerContext = {
  render: () => {
    return PointerContextExample();
  },
};

export const RenderingContext = {
  args: { retina: false },
  render: (args) => {
    return RenderingContextExample(args);
  },
};

export const SpeedContext = {
  render: () => {
    return SpeedContextExample();
  },
};
