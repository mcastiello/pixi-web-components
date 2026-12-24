import { watchKeyboard } from '../../src/utils/scene.js';

test('releases a tracked key after its modifier has already been released', () => {
  const report = jest.fn();
  const unsubscribe = watchKeyboard([{ key: 'a', shift: true }], report);
  const down = new KeyboardEvent('keydown', {
    key: 'a',
    shiftKey: true,
    cancelable: true,
  });
  const up = new KeyboardEvent('keyup', {
    key: 'a',
    shiftKey: false,
    cancelable: true,
  });
  try {
    window.dispatchEvent(down);
    window.dispatchEvent(up);

    expect(down.defaultPrevented).toBe(true);
    expect(up.defaultPrevented).toBe(true);
    expect(report.mock.calls).toEqual([[[false]], [[true]], [[false]]]);
  } finally {
    unsubscribe();
  }
});
