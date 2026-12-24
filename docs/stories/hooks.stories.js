import UseAnimatedEffectExample from '../src/examples/use-animated-effect-example.js';
import UseAnimatedProgressExample from '../src/examples/use-animated-progress-example.js';
import UseKeyboardExample from '../src/examples/use-keyboard-example.js';
import UseTweenAnimationExample from '../src/examples/use-tween-animation-example.js';

export default { title: 'Helpers' };

export const UseAnimatedEffect = {
  render: () => UseAnimatedEffectExample(),
};

export const UseAnimatedProgress = {
  render: () => UseAnimatedProgressExample(),
};

export const UseKeyboard = {
  render: () => UseKeyboardExample({ height: 400 }),
};

export const UseTweenAnimation = {
  render: () => UseTweenAnimationExample(),
};
