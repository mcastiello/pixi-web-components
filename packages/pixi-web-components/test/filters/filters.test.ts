import { AlphaFilter as NativeAlphaFilter, ColorMatrixFilter as NativeColorMatrixFilter, Container, WebGLRenderer } from 'pixi.js';
import { EffectType } from '../../src';
import { AlphaFilter, filterTags } from '../../src/filters';
import { applyColorEffects } from '../../src/filters/effects/apply-color-effects';

beforeEach(() => {
  jest.spyOn(WebGLRenderer.prototype, 'init').mockRejectedValue(new Error('WebGL is unavailable in jsdom'));
});

afterEach(() => {
  document.body.replaceChildren();
  jest.restoreAllMocks();
});

/** Mounts filters under a container so native attachment matches the browser lifecycle. */
function mountFilters(...filters: HTMLElement[]) {
  const canvas = document.createElement('pixi-canvas');
  const wrapper = document.createElement('pixi-display-object');
  wrapper.item = new Container();
  wrapper.append(...filters);
  canvas.append(wrapper);
  document.body.append(canvas);
  return wrapper.element;
}

test('pixi-filter retains shared native filters until their last declaration disconnects', () => {
  const filter = new NativeAlphaFilter();
  const first = document.createElement('pixi-filter');
  const second = document.createElement('pixi-filter');
  first.item = filter;
  second.item = filter;
  const container = mountFilters(first, second);
  expect(container.filters).toEqual([filter]);

  first.remove();
  expect(container.filters).toEqual([filter]);
  second.remove();
  expect(container.filters ?? []).toHaveLength(0);
});

test('alpha-filter applies the declared opacity to the attached native filter', () => {
  const filter = document.createElement('pixi-alpha-filter');
  filter.props = { alpha: 0.3 };
  const container = mountFilters(filter);

  expect(filter.element?.alpha).toBeCloseTo(0.3);
  expect(container.filters).toEqual([filter.element]);
});

test('blur-filter uses a common strength with an independent x-axis override', () => {
  const filter = document.createElement('pixi-blur-filter');
  filter.props = { blur: 5, blurX: 2, quality: 3 };
  mountFilters(filter);

  expect(filter.element?.strengthX).toBe(2);
  expect(filter.element?.strengthY).toBe(5);
  expect(filter.element?.quality).toBe(3);
});

test('noise-filter updates noise strength and seed on its native filter', () => {
  const filter = document.createElement('pixi-noise-filter');
  filter.props = { noise: 0.2, seed: 0.25 };
  mountFilters(filter);

  expect(filter.element?.noise).toBeCloseTo(0.2);
  expect(filter.element?.seed).toBeCloseTo(0.25);
});

test('fxaa-filter attaches the WebGL program for antialiasing', () => {
  const filter = document.createElement('pixi-fxaa-filter');
  const container = mountFilters(filter);

  expect(filter.element?.glProgram).toBeDefined();
  expect(container.filters).toEqual([filter.element]);
});

test('color-matrix-filter keeps effects isolated between sibling filters', async () => {
  const first = document.createElement('pixi-color-matrix-filter');
  const second = document.createElement('pixi-color-matrix-filter');
  first.append(document.createElement('pixi-sepia-effect'));
  mountFilters(first, second);
  await Promise.resolve();

  const expected = new NativeColorMatrixFilter();
  expect(second.element?.matrix).toEqual(expected.matrix);
  expected.sepia(true);
  expect(first.element?.matrix).toEqual(expected.matrix);
});

test('the effects module publishes changed parameters and disables the old matrix operation', async () => {
  const matrix = document.createElement('pixi-color-matrix-filter');
  const effect = document.createElement('pixi-hue-effect');
  effect.props = { rotation: 20 };
  matrix.append(effect);
  mountFilters(matrix);
  await Promise.resolve();

  const expected = new NativeColorMatrixFilter();
  expected.hue(20, true);
  expect(matrix.element?.matrix).toEqual(expected.matrix);
  effect.props = { enabled: false, rotation: 20 };
  await Promise.resolve();
  expected.reset();
  expect(matrix.element?.matrix).toEqual(expected.matrix);
});

test('apply-color-effects resets old state, applies effects in order, and skips disabled entries', () => {
  const filter = new NativeColorMatrixFilter();
  filter.greyscale(1, true);
  applyColorEffects(filter, [
    { id: 'contrast', effect: EffectType.Contrast, params: [0.2] },
    { id: 'hue', effect: EffectType.Hue, params: [45], enabled: false },
    { id: 'negative', effect: EffectType.Negative },
  ]);

  const expected = new NativeColorMatrixFilter();
  expected.contrast(0.2, true);
  expected.negative(true);
  expect(filter.matrix).toEqual(expected.matrix);
});

test('the filters barrel exports the constructors registered for built-in filters', () => {
  expect(filterTags['pixi-alpha-filter']).toBe(AlphaFilter);
  expect(document.createElement('pixi-alpha-filter')).toBeInstanceOf(AlphaFilter);
});
