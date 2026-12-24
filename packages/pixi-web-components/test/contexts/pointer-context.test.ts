import { PointerContext } from '../../src/contexts/pointer-context.js';
import { Events } from '../../src/types/index.js';
import '../../src/index.js';

test('reports backing-pixel coordinates and clears interaction on disconnect', () => {
  const canvas = document.createElement('pixi-canvas');
  const pointer = new PointerContext(canvas);
  canvas.context!.rendering.resize(200, 100);
  const bounds = jest
    .spyOn(canvas.view, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(10, 20, 100, 50));

  pointer.connect();
  try {
    canvas.view.dispatchEvent(
      new MouseEvent(Events.PointerDown, { clientX: 35, clientY: 30 }),
    );
    expect(pointer.state).toEqual({ x: 50, y: 20, over: true, selected: true });
  } finally {
    pointer.disconnect();
    bounds.mockRestore();
  }

  canvas.view.dispatchEvent(new MouseEvent(Events.PointerDown));
  expect(pointer.state).toEqual({ x: 0, y: 0, over: false, selected: false });
});
