import { initialiseTags, pixiTags } from '../../src/utils/init.js';

test('registers scene elements and installs the stylesheet only once', () => {
  initialiseTags();
  initialiseTags();

  expect(customElements.get('pixi-canvas')).toBe(pixiTags['pixi-canvas']);
  expect(customElements.get('pixi-graphics')).toBe(pixiTags['pixi-graphics']);
  expect(
    document.head.querySelectorAll('style[data-pixi-web-components]'),
  ).toHaveLength(1);
});
