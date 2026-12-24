import { Ticker } from 'pixi.js';
import { AnimationContext } from '../../src/contexts/animation-context.js';
import '../../src/index.js';

test('advances normalized progress using the speed-adjusted frame duration', async () => {
  const animation = new AnimationContext(document.createElement('pixi-canvas'));
  const ticker = new Ticker();
  ticker.deltaMS = 10;
  const report = jest.fn();
  const unsubscribe = animation.animatedProgress(40, report);

  animation.tick(ticker, 2);
  animation.tick(ticker, 2);
  await Promise.resolve();

  expect(report.mock.calls).toEqual([[0], [0.5], [1]]);
  unsubscribe();
  ticker.destroy();
});
