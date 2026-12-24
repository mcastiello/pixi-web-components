import type { PixiCanvas } from '../components/pixi-canvas.js';
import { StoreContext } from './store-context.js';
import { changedProps } from '../utils/scene.js';

const programmaticOwner = {};

/** Tracks effective element properties and coordinates programmatic overrides. */
export class PropsContext extends StoreContext<{
  properties: Record<string, unknown>;
}> {
  #overrides: Record<string, unknown> = {};

  /** Creates an empty property scope with an optional override handler. */
  constructor(
    canvas: PixiCanvas,
    private readonly apply?: (owner: object, values?: object) => void,
  ) {
    super(canvas, { properties: {} });
  }

  /** Returns the element's last published effective properties. */
  get properties() {
    return this.state.properties;
  }

  /** Merges values into the programmatic override layer. */
  updateProperties(values: Record<string, unknown>) {
    this.#overrides = { ...this.#overrides, ...values };
    if (this.apply) {
      this.apply(programmaticOwner, this.#overrides);
    } else {
      this.publish({ ...this.properties, ...values });
    }
  }

  /** Sets or removes the overrides registered by a particular owner. */
  setOverrides(owner: object, values?: object) {
    this.apply?.(owner, values);
  }

  /** Notifies subscribers when the effective properties change. */
  publish(properties: object) {
    if (Object.keys(changedProps(this.properties, properties)).length) {
      this.replace({ properties: properties as Record<string, unknown> });
    }
  }
}
