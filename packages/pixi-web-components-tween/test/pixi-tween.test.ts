import { PixiBaseComponent } from '@mcastiello/pixi-web-components';
import '../src';

/** Exposes two numeric properties for the tween test. */
class TestTarget extends PixiBaseComponent<{ x: number; y: number }> {}

customElements.define('tween-test-target', TestTarget);

test('interpolates parent properties and removes its override when disconnected', () => {
  const target = new TestTarget();
  target.props = { x: 10, y: 0 };
  const horizontal = document.createElement('pixi-tween');
  const vertical = document.createElement('pixi-tween');
  horizontal.targets = { x: 30 };
  horizontal.props = { ...horizontal.props, ease: 'PowerOneIn' };
  vertical.targets = { y: 50 };
  target.append(horizontal, vertical);
  document.body.append(target);
  try {
    horizontal.controls.setTime(500);
    vertical.controls.setTime(500);
    expect(target.effectiveProps).toEqual({ x: 15, y: 25 });
    expect(target.props).toEqual({ x: 10, y: 0 });

    horizontal.remove();
    expect(target.effectiveProps).toEqual({ x: 10, y: 25 });
  } finally {
    target.remove();
  }
});
