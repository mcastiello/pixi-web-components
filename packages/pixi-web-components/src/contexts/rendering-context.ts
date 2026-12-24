import { Rectangle, WebGLRenderer } from 'pixi.js';
import type { Container, WebGLOptions } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import { StoreContext } from './store-context.js';
import {
  updateDisplayProps,
  updateFilterProps,
  updateGraphicsProps,
  updateSpriteProps,
  updateTilingSpriteProps,
} from '../utils/properties.js';

type RenderState = {
  stage: Container;
  renderer?: WebGLRenderer;
  width: number;
  height: number;
  renderId: number;
};

/** Owns renderer lifecycle, drawing invalidation, and scene dimensions. */
export class RenderingContext extends StoreContext<RenderState> {
  #pending: Promise<void> = Promise.resolve();
  #generation = 0;
  #dirty = true;

  /** Creates a scene rendering scope that can borrow an upstream renderer. */
  constructor(
    canvas: PixiCanvas,
    stage: Container,
    private readonly upstream?: RenderingContext,
  ) {
    super(canvas, { stage, width: 0, height: 0, renderId: 0 });
  }

  /** Returns the native container rendered by this scope. */
  get stage() {
    return this.state.stage;
  }
  /**
   * Returns the active WebGL renderer, including an upstream renderer when
   * supplied.
   */
  get renderer(): WebGLRenderer | undefined {
    return this.upstream?.renderer ?? this.state.renderer;
  }
  /** Returns the current backing width in pixels. */
  get width() {
    return this.state.width;
  }
  /** Returns the current backing height in pixels. */
  get height() {
    return this.state.height;
  }
  /** Returns the number of draws completed by this rendering scope. */
  get renderId() {
    return this.state.renderId;
  }

  /** Queues WebGL initialization and returns a promise for the current attempt. */
  connect(options: Partial<WebGLOptions>) {
    const generation = ++this.#generation;
    // Serialize initialization, even if a newer connection supersedes a pending one.
    this.#pending = this.#pending.then(() => {
      return this.#initializeRenderer(options, generation);
    });
    return this.#pending;
  }

  /**
   * Initializes a renderer and disposes it if the canvas disconnected while it
   * was loading.
   */
  async #initializeRenderer(
    options: Partial<WebGLOptions>,
    generation: number,
  ) {
    if (generation !== this.#generation) {
      return;
    }
    const renderer = new WebGLRenderer();
    try {
      await renderer.init({
        ...options,
        canvas: this.canvas.view,
        width: this.width,
        height: this.height,
      });
    } catch (error) {
      this.#handleInitError(renderer, generation, error);
      return;
    }

    if (generation !== this.#generation) {
      renderer.destroy();
      return;
    }

    this.replace({ ...this.state, renderer });
    this.update();
    this.canvas.emit('ready', renderer);
  }

  /**
   * Disposes a failed renderer and reports the error to the current canvas
   * connection.
   */
  #handleInitError(
    renderer: WebGLRenderer,
    generation: number,
    error: unknown,
  ) {
    try {
      renderer.destroy();
    } catch {
      // A failed renderer may only be partially initialized.
    }
    if (generation === this.#generation) {
      this.canvas.emit('renderer-error', error);
    }
  }

  /** Invalidates pending initialization and releases the active renderer. */
  disconnect() {
    this.#generation++;
    const renderer = this.renderer;
    if (renderer) {
      this.replace({
        stage: this.stage,
        width: this.width,
        height: this.height,
        renderId: this.renderId,
      });
      renderer.destroy();
    }
  }

  /** Records the backing dimensions and requests a draw. */
  resize(width: number, height: number) {
    if (width === this.width && height === this.height) {
      return;
    }
    this.replace({
      stage: this.stage,
      renderer: this.state.renderer,
      width,
      height,
      renderId: this.renderId,
    });
    this.update();
  }

  /** Marks the scene as needing a draw. */
  update = () => {
    this.#dirty = true;
  };

  /** Returns and clears the pending invalidation flag. */
  consumeInvalidation() {
    const dirty = this.#dirty;
    this.#dirty = false;
    return dirty;
  }

  /** Renders a dirty stage, resizing the renderer if needed. */
  draw() {
    const { renderer, stage, width, height, renderId } = this.state;
    if (!renderer || !this.#dirty) {
      return false;
    }
    if (renderer.screen.width !== width || renderer.screen.height !== height) {
      renderer.resize(width, height);
    }
    this.#dirty = false;
    renderer.render(stage);
    this.replace({ stage, renderer, width, height, renderId: renderId + 1 });
    return true;
  }

  /** Renders a container into a texture of the requested size. */
  getTexture(container: Container, width: number, height: number) {
    if (!this.renderer || width <= 0 || height <= 0) {
      return;
    }
    return this.renderer.textureGenerator.generateTexture({
      target: container,
      frame: new Rectangle(0, 0, width, height),
      resolution: 1,
    });
  }

  /** Applies display properties and invalidates the scene. */
  genericProps(...args: Parameters<typeof updateDisplayProps>) {
    updateDisplayProps(...args);
    this.update();
  }

  /** Applies sprite properties and invalidates the scene. */
  spriteProps(...args: Parameters<typeof updateSpriteProps>) {
    updateSpriteProps(...args);
    this.update();
  }

  /** Applies graphics properties and invalidates the scene. */
  graphicsProps(...args: Parameters<typeof updateGraphicsProps>) {
    updateGraphicsProps(...args);
    this.update();
  }

  /** Applies tiling properties and invalidates the scene. */
  tilingSpriteProps(...args: Parameters<typeof updateTilingSpriteProps>) {
    updateTilingSpriteProps(...args);
    this.update();
  }

  /** Applies filter properties and invalidates the scene. */
  filterProps(...args: Parameters<typeof updateFilterProps>) {
    updateFilterProps(...args);
    this.update();
  }
}
