import { StoreContext } from '../../src/contexts/store-context.js';
import '../../src/index.js';

/** Makes snapshot replacement available to this test. */
class Counter extends StoreContext<{ count: number }> {
  /** Publishes a new count. */
  setCount(count: number) {
    this.replace({ count });
  }
}

test('skips queued notifications when the subscriber has already unsubscribed', async () => {
  const store = new Counter(document.createElement('pixi-canvas'), {
    count: 0,
  });
  const report = jest.fn();
  const unsubscribe = store.subscribe(report);
  store.setCount(5);
  unsubscribe();
  await Promise.resolve();

  expect(store.state).toEqual({ count: 5 });
  expect(report.mock.calls).toEqual([[{ count: 0 }]]);
});
