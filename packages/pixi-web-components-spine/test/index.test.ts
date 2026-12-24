import { initialiseSpineTags, PixiSpine, PixiSpineSlot } from '../src';

test('registers both Spine elements and does not redefine either tag', () => {
  const define = jest.spyOn(customElements, 'define');
  try {
    initialiseSpineTags();
    expect(customElements.get('pixi-spine')).toBe(PixiSpine);
    expect(customElements.get('pixi-spine-slot')).toBe(PixiSpineSlot);
    expect(define).not.toHaveBeenCalled();
  } finally {
    define.mockRestore();
  }
});
