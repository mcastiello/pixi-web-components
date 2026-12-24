import {
  PageSection,
  getBreadcrumbs,
  getChildPages,
  getComponentUrl,
  getPageFilename,
  getPageLabel,
} from '../src/pages';

test('keeps reference URLs and labels when page filenames use kebab-case', () => {
  expect(getBreadcrumbs('FXAAFilter')).toEqual([
    PageSection.Home,
    PageSection.Filters,
    'FXAAFilter',
  ]);
  expect(getChildPages(PageSection.Filters)).toContain('FXAAFilter');
  expect(getComponentUrl('FXAAFilter')).toBe('/index/filters/fxaafilter/');
  expect(getPageFilename('FXAAFilter')).toBe('fxaa-filter.html');
  expect(getPageFilename('ToBGREffect')).toBe('to-bgr-effect.html');
  expect(getPageLabel(PageSection.Helpers)).toBe('Helpers');
  expect(getPageLabel('UseKeyboard')).toBe('watchKeyboard');
});
