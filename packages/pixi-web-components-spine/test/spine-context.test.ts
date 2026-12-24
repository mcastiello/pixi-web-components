import '../src';
import { getSpine, getSpineElement } from '../src/spine-context';

test('finds the nearest Spine element across a shadow root', () => {
  const outer = document.createElement('pixi-spine');
  const inner = document.createElement('pixi-spine');
  const host = document.createElement('div');
  const slot = document.createElement('div');
  host.attachShadow({ mode: 'open' }).append(slot);
  inner.append(host);
  outer.append(inner);

  expect(getSpineElement(slot)).toBe(inner);
  expect(getSpine(slot)).toBeUndefined();
  expect(getSpineElement(document.createElement('div'))).toBeUndefined();
});
