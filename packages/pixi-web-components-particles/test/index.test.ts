import { initialiseParticleTags, PixiParticles } from '../src';

test('registers the particle element without redefining an existing tag', () => {
  const define = jest.spyOn(customElements, 'define');
  try {
    initialiseParticleTags();
    expect(customElements.get('pixi-particles')).toBe(PixiParticles);
    expect(define).not.toHaveBeenCalled();
  } finally {
    define.mockRestore();
  }
});
