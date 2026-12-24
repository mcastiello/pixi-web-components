import { PixiParticles } from './components/pixi-particles.js';

export { PixiParticles };
export type {
  ParticleEmitterConfig,
  PixiParticlesProps,
} from './props/index.js';

/** Registers the particle custom element once in the supplied registry. */
export function initialiseParticleTags(registry = globalThis.customElements) {
  if (registry && !registry.get('pixi-particles')) {
    registry.define('pixi-particles', PixiParticles);
  }
}

initialiseParticleTags();

declare global {
  interface HTMLElementTagNameMap {
    'pixi-particles': PixiParticles;
  }
}
