import { Point } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import type { Coords } from '../types/index.js';
import { StoreContext } from './store-context.js';

/** Collects ordered points contributed by descendants of a graphics path. */
export class PointsContext extends StoreContext<{ points: Point[] }> {
  readonly #points = new Map<string, Point>();

  /** Creates an empty point collection with an optional change callback. */
  constructor(
    canvas: PixiCanvas,
    private readonly onChange?: () => void,
  ) {
    super(canvas, { points: [] });
  }

  /** Returns the points in registration order. */
  get points() {
    return this.state.points;
  }

  /** Adds or moves a point while retaining its position in the sequence. */
  addPoint(id: string, point: Coords) {
    const previous = this.#points.get(id);
    if (previous?.x === point.x && previous.y === point.y) {
      return;
    }
    this.#points.set(id, new Point(point.x, point.y));
    this.#update();
  }

  /** Removes a point by identifier. */
  removePoint(id: string) {
    if (this.#points.delete(id)) {
      this.#update();
    }
  }

  /** Publishes the ordered points and calls the change callback. */
  #update() {
    this.replace({ points: [...this.#points.values()] });
    this.onChange?.();
  }
}
