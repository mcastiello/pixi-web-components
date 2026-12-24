import { createStore } from '@mcastiello/simple-store';
import type { ActionDefinition } from '@mcastiello/simple-store';
import type { PixiCanvas } from '../components/pixi-canvas.js';

/**
 * Provides a canvas-owned state snapshot and subscription lifecycle backed by
 * Simple Store.
 */
export class StoreContext<State extends Record<string, unknown>> {
  readonly #store;

  /** Creates the backing store with the initial snapshot. */
  constructor(
    readonly canvas: PixiCanvas,
    initialState: State,
  ) {
    this.#store = createStore<
      { snapshot: State },
      { replace: ActionDefinition<'replace', { state: State }> }
    >(
      (_, action) => {
        return { snapshot: action.payload.state };
      },
      { snapshot: initialState },
    );
  }

  /** Returns the latest committed state snapshot. */
  get state(): Readonly<State> {
    return this.#store.state.snapshot!;
  }

  /**
   * Provides the current and subsequent snapshots until the returned function
   * is called.
   */
  subscribe(listener: (state: Readonly<State>) => void): () => void {
    let subscribed = true;
    const unsubscribe = this.#store.subscribe(({ snapshot }, action) => {
      if (!action) {
        listener(snapshot);
      } else {
        // Simple Store invokes subscribers before committing the new state.
        queueMicrotask(() => {
          if (subscribed) {
            listener(snapshot);
          }
        });
      }
    });
    return () => {
      subscribed = false;
      unsubscribe();
    };
  }

  /** Publishes a distinct snapshot to the backing store. */
  protected replace(state: State): void {
    if (state !== this.state) {
      this.#store.dispatch('replace', { state });
    }
  }
}
