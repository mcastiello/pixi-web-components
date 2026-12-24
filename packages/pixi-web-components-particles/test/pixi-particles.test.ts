import { ParticleContainer } from 'pixi.js';
import '../src';

test('retains living particles when emission stops and destroys them when detached', async () => {
  const thruster = document.createElement('pixi-particles');
  thruster.config = { lifetime: { min: 1, max: 1 }, frequency: 0.1 };
  document.body.append(thruster);
  try {
    const emitter = thruster.emitter!;
    emitter.update(0.1);
    const batch = thruster.element.children[0] as ParticleContainer;
    const count = batch.particleChildren.length;
    expect(count).toBeGreaterThan(0);

    thruster.setAttribute('emit', 'false');
    await Promise.resolve();
    emitter.update(0.1);
    expect(thruster.emitter).toBe(emitter);
    expect(batch.particleChildren).toHaveLength(count);
    thruster.remove();
    expect(batch.destroyed).toBe(true);
    expect(thruster.element.children).toHaveLength(0);
  } finally {
    thruster.remove();
  }
});
