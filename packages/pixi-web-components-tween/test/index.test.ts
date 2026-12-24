import { initialiseTweenTags, PixiTween } from '../src';

test('registers the tween element without redefining the existing tag', () => {
  const define = jest.spyOn(customElements, 'define');
  try {
    initialiseTweenTags();
    expect(customElements.get('pixi-tween')).toBe(PixiTween);
    expect(define).not.toHaveBeenCalled();
  } finally {
    define.mockRestore();
  }
});
