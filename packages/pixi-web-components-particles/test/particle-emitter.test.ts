import { Container, ParticleContainer, Texture } from 'pixi.js';
import { ParticleEmitter } from '../src/particle-emitter';

test('removes expired particles and releases their empty batches', () => {
  const parent = new Container();
  const emitter = new ParticleEmitter(parent, [Texture.WHITE], {
    frequency: 1,
    lifetime: { min: 0.5, max: 0.5 },
  });

  try {
    emitter.update(0);
    const batch = parent.children[0] as ParticleContainer;
    expect(batch.particleChildren).toHaveLength(1);
    expect(batch.particleChildren[0].texture).toBe(Texture.WHITE);

    emitter.update(0.5);
    expect(parent.children).toHaveLength(0);
    expect(batch.destroyed).toBe(true);
    expect(Texture.WHITE.destroyed).toBe(false);
  } finally {
    emitter.destroy();
    parent.destroy();
  }
});
