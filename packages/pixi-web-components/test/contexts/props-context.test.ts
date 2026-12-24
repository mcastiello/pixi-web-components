import { PropsContext } from '../../src/contexts/props-context.js';
import '../../src/index.js';

test('reports only changes to effective property values', async () => {
  const props = new PropsContext(document.createElement('pixi-canvas'));
  const report = jest.fn();
  const unsubscribe = props.subscribe(report);
  props.publish({ x: 2 });
  props.publish({ x: 2 });
  props.updateProperties({ y: 4 });
  await Promise.resolve();

  expect(report.mock.calls).toEqual([
    [{ properties: {} }],
    [{ properties: { x: 2 } }],
    [{ properties: { x: 2, y: 4 } }],
  ]);
  unsubscribe();
});
