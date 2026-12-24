import {
  AlphaFilter as NativeAlphaFilter,
  ColorMatrixFilter as NativeColorMatrixFilter,
  Container,
  WebGLRenderer,
} from 'pixi.js';
import { initialiseTags } from '../src';

beforeAll(() => {
  return initialiseTags();
});

beforeEach(() => {
  jest
    .spyOn(WebGLRenderer.prototype, 'init')
    .mockRejectedValue(new Error('WebGL is unavailable in jsdom'));
});

afterEach(() => {
  document.body.replaceChildren();
  document.head.querySelector('[data-test]')?.remove();
  jest.restoreAllMocks();
});

test('moves only wrapper-owned filters to a replacement container', () => {
  const canvas = document.createElement('pixi-canvas');
  const wrapper = document.createElement('pixi-display-object');
  const filter = document.createElement('pixi-alpha-filter');
  const initial = new Container();
  const next = new Container();
  const external = new NativeAlphaFilter();
  initial.filters = [external];
  wrapper.props = { item: initial };
  wrapper.append(filter);
  canvas.append(wrapper);
  document.body.append(canvas);

  expect(canvas.stage.children).toEqual([initial]);
  expect(initial.filters).toEqual([external, filter.element]);

  wrapper.props = { item: next };
  expect(initial.filters).toEqual([external]);
  expect(next.filters).toEqual([filter.element]);

  filter.remove();
  expect(next.filters ?? []).toHaveLength(0);
  expect(initial.destroyed).toBe(false);
});

test('reapplies a CSS-driven scene property when the class is added or removed', () => {
  const style = document.createElement('style');
  style.dataset.test = '';
  style.textContent =
    'pixi-container.shifted { --pixi-x: 28px; opacity: 0.4; }';
  document.head.append(style);
  const canvas = document.createElement('pixi-canvas');
  const container = document.createElement('pixi-container');
  canvas.append(container);
  document.body.append(canvas);

  container.classList.add('shifted');
  expect(container.element.x).toBe(28);
  expect(container.element.alpha).toBe(0.4);
  container.classList.remove('shifted');
  expect(container.element.x).toBe(0);
  expect(container.element.alpha).toBe(1);
});

test('applies matrix effects in order and removes detached effects', async () => {
  const canvas = document.createElement('pixi-canvas');
  const filter = document.createElement('pixi-color-matrix-filter');
  const hue = document.createElement('pixi-hue-effect');
  hue.props = { rotation: 45 };
  const negative = document.createElement('pixi-negative-effect');
  filter.append(negative, hue);
  canvas.append(filter);
  document.body.append(canvas);

  const expected = new NativeColorMatrixFilter();
  expected.negative(true);
  expected.hue(45, true);
  await new Promise((resolve) => {
    return setTimeout(resolve, 0);
  });
  expect(filter.element?.matrix).toEqual(expected.matrix);

  negative.remove();
  expected.reset();
  expected.hue(45, true);
  await new Promise((resolve) => {
    return setTimeout(resolve, 0);
  });
  expect(filter.element?.matrix).toEqual(expected.matrix);
});
