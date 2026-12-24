import type { PixiCanvas } from '../components/pixi-canvas.js';
import { Events } from '../types/index.js';
import type { PointerContextType } from '../types/index.js';
import { StoreContext } from './store-context.js';

/** Tracks pointer coordinates and selection within a canvas. */
export class PointerContext extends StoreContext<PointerContextType> {
  #events?: AbortController;

  /** Creates an inactive pointer state for the canvas. */
  constructor(canvas: PixiCanvas) {
    super(canvas, { x: 0, y: 0, over: false, selected: false });
  }

  /** Returns the horizontal pointer position in backing pixels. */
  get x() {
    return this.state.x;
  }
  /** Returns the vertical pointer position in backing pixels. */
  get y() {
    return this.state.y;
  }
  /** Reports whether the pointer is over the canvas. */
  get over() {
    return this.state.over;
  }
  /** Reports whether the pointer is currently pressed on the canvas. */
  get selected() {
    return this.state.selected;
  }

  /** Subscribes to pointer movement and selection events on the canvas view. */
  connect() {
    this.#events = new AbortController();
    const options = { signal: this.#events.signal };
    const view = this.canvas.view;
    view.addEventListener(Events.PointerMove, this.updatePosition, options);
    view.addEventListener('pointerenter', this.pointerOver, options);
    view.addEventListener('pointerleave', this.pointerCancel, options);
    view.addEventListener(Events.PointerCancel, this.pointerCancel, options);
    view.addEventListener(Events.PointerDown, this.pointerStart, options);
    view.addEventListener(Events.PointerUp, this.pointerEnd, options);
  }

  /** Removes all pointer listeners and resets interaction state. */
  disconnect() {
    this.#events?.abort();
    this.#setState({ x: 0, y: 0, over: false, selected: false });
  }

  /** Publishes the pointer state only when a field has changed. */
  #setState(next: PointerContextType) {
    if (
      next.x !== this.x ||
      next.y !== this.y ||
      next.over !== this.over ||
      next.selected !== this.selected
    ) {
      this.replace(next);
    }
  }

  /** Converts viewport coordinates into canvas backing pixels. */
  #canvasPosition(event: PointerEvent) {
    const rect = this.canvas.view.getBoundingClientRect();
    const { width, height } = this.canvas.context!.rendering;
    // Convert CSS pixels to backing pixels, which can differ on a high-density canvas.
    return {
      x: (event.clientX - rect.left) * (rect.width ? width / rect.width : 1),
      y: (event.clientY - rect.top) * (rect.height ? height / rect.height : 1),
    };
  }

  /** Selects the canvas and records the pointer position. */
  pointerStart = (event: PointerEvent) => {
    this.#setState({
      ...this.#canvasPosition(event),
      over: true,
      selected: true,
    });
  };
  /** Clears selection and records the pointer position. */
  pointerEnd = (event: PointerEvent) => {
    this.#setState({
      ...this.#canvasPosition(event),
      over: true,
      selected: false,
    });
  };
  /** Records the position of a pointer that is over the canvas. */
  pointerOver = (event: PointerEvent) => {
    this.#setState({
      ...this.#canvasPosition(event),
      over: true,
      selected: this.selected,
    });
  };
  /** Updates the active position in response to pointer movement. */
  updatePosition = (event: PointerEvent) => {
    this.pointerOver(event);
  };
  /** Clears hover and selection while retaining the last coordinates. */
  pointerCancel = () => {
    this.#setState({ x: this.x, y: this.y, over: false, selected: false });
  };
}
