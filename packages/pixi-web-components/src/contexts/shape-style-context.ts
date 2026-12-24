import type { PixiCanvas } from '../components/pixi-canvas.js';
import type {
  FillDefinition,
  LineDefinition,
  ShapeType,
} from '../types/index.js';
import { StoreContext } from './store-context.js';

type StyleState = {
  fill?: FillDefinition;
  line?: LineDefinition;
  holes?: ShapeType[];
};

/** Stores the fill, stroke, and cutouts of the current graphics shape. */
export class ShapeStyleContext extends StoreContext<StyleState> {
  #style: StyleState = {};

  /** Creates an empty shape style with an optional redraw callback. */
  constructor(
    canvas: PixiCanvas,
    private readonly onChange?: () => void,
  ) {
    super(canvas, {});
  }

  /** Returns the current fill definition. */
  get fill() {
    return this.state.fill;
  }
  /** Returns the current stroke definition. */
  get line() {
    return this.state.line;
  }
  /** Returns the cutouts applied to the shape. */
  get holes() {
    return this.state.holes;
  }

  /** Sets or clears the current fill. */
  setFillStyle(fill?: FillDefinition) {
    this.#update({ ...this.#style, fill });
  }
  /** Sets or clears the current stroke. */
  setLineStyle(line?: LineDefinition) {
    this.#update({ ...this.#style, line });
  }
  /** Replaces the current shape cutouts. */
  setHoles(holes?: ShapeType[]) {
    this.#update({ ...this.#style, holes });
  }

  /** Publishes a new style and notifies the graphics owner. */
  #update(style: StyleState) {
    this.#style = style;
    this.replace(style);
    this.onChange?.();
  }
}
