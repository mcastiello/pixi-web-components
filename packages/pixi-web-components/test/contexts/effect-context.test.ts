import { EffectContext } from '../../src/contexts/effect-context.js';
import { EffectType } from '../../src/types/index.js';
import '../../src/index.js';

test('replaces an effect without changing the order of its neighbors', () => {
  const effects = new EffectContext(document.createElement('pixi-canvas'));
  effects.updateEffect({ id: 'first', effect: EffectType.Hue, params: [30] });
  effects.updateEffect({ id: 'second', effect: EffectType.Negative });
  effects.updateEffect({ id: 'first', effect: EffectType.Hue, params: [90] });

  expect([...effects.effects.keys()]).toEqual(['first', 'second']);
  expect(effects.effects.get('first')?.params).toEqual([90]);
  effects.removeEffect('first');
  expect([...effects.effects.keys()]).toEqual(['second']);
});
