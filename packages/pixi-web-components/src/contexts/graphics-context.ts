import type { PixiCanvas } from '../components/pixi-canvas.js';
import type { DrawShapeDefinition } from '../types/index.js';
import { StoreContext } from './store-context.js';

/** Stores drawing definitions and notifies the graphics element when they change. */
export class GraphicsContext extends StoreContext<{
  shapes: ReadonlyMap<string, DrawShapeDefinition>;
}> {
  /** Creates an empty shape registry and accepts an optional redraw callback. */
  constructor(
    canvas: PixiCanvas,
    private readonly onChange?: (
      shapes: ReadonlyMap<string, DrawShapeDefinition>,
    ) => void,
  ) {
    super(canvas, { shapes: new Map() });
  }

  /** Returns the active shape definitions in registration order. */
  get shapes() {
    return this.state.shapes;
  }

  /** Adds or updates a shape by its identifier. */
  drawShape(definition: DrawShapeDefinition) {
    this.#update(new Map(this.shapes).set(definition.id, definition));
  }

  /** Removes a drawing definition and requests a redraw when it existed. */
  removeShape(id: string) {
    const next = new Map(this.shapes);
    if (next.delete(id)) {
      this.#update(next);
    }
  }

  /** Publishes the registry and calls the graphics redraw callback. */
  #update(shapes: ReadonlyMap<string, DrawShapeDefinition>) {
    this.replace({ shapes });
    this.onChange?.(shapes);
  }
}
