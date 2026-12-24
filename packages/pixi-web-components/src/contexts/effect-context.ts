import type { PixiCanvas } from '../components/pixi-canvas.js';
import type { EffectValue } from '../types/index.js';
import { StoreContext } from './store-context.js';

/** Stores the color effects applied in a filter scope. */
export class EffectContext extends StoreContext<{
  effects: ReadonlyMap<string, EffectValue>;
}> {
  /** Creates an empty registry for the canvas. */
  constructor(canvas: PixiCanvas) {
    super(canvas, { effects: new Map() });
  }

  /** Returns registered effects indexed by identifier in insertion order. */
  get effects() {
    return this.state.effects;
  }

  /** Inserts or replaces an effect while retaining its position in the registry. */
  updateEffect(value: EffectValue) {
    this.replace({ effects: new Map(this.effects).set(value.id, value) });
  }

  /** Removes the effect with the supplied identifier. */
  removeEffect(id: string) {
    const next = new Map(this.effects);
    if (next.delete(id)) {
      this.replace({ effects: next });
    }
  }
}
