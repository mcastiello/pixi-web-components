import { Container, Rectangle, Ticker } from 'pixi.js';
import type { WebGLRenderer, WebGLOptions } from 'pixi.js';
import { createCanvasContext } from '../contexts/index.js';
import type { PixiContext } from '../contexts/index.js';
import type { PixiCanvasProps } from '../props/index.js';
import { Events, Overflow } from '../types/index.js';
import { refreshPixiFilters } from '../filters/index.js';
import { PixiBaseComponent } from './pixi-base-component.js';

type SceneClient = {
  /** Applies elapsed time before the canvas measures the frame. */
  sceneFrame(elapsed: number): void;
  /** Receives a callback when the renderer draws the scene. */
  sceneRendered(): void;
  /** Measures current dimensions for downstream layout and collision checks. */
  sceneMeasure?(): void;
  /** Checks for collisions after all clients have measured their geometry. */
  sceneCollisions?(): void;
};

const domEvents = {
  [Events.MouseDown]: 'onMouseDown',
  [Events.MouseMove]: 'onMouseMove',
  [Events.MouseOut]: 'onMouseOut',
  [Events.MouseOver]: 'onMouseOver',
  [Events.MouseUp]: 'onMouseUp',
  [Events.PointerCancel]: 'onPointerCancel',
  [Events.PointerDown]: 'onPointerDown',
  [Events.PointerMove]: 'onPointerMove',
  [Events.PointerOut]: 'onPointerOut',
  [Events.PointerOver]: 'onPointerOver',
  [Events.PointerUp]: 'onPointerUp',
  [Events.TouchCancel]: 'onTouchCancel',
  [Events.TouchEnd]: 'onTouchEnd',
  [Events.TouchMove]: 'onTouchMove',
  [Events.TouchStart]: 'onTouchStart',
} as const;

/**
 * Owns a Pixi renderer, the root scene, and the frame loop for its descendant
 * elements.
 */
export class PixiCanvas extends PixiBaseComponent<PixiCanvasProps> {
  readonly view: HTMLCanvasElement;
  readonly stage = new Container();
  readonly #scene: PixiContext;
  readonly #clients = new Set<SceneClient>();
  #pointerSubscription?: () => void;
  #resizeObserver?: ResizeObserver;
  #rendererOptions = '';
  #textureSources = '';
  #configuredSpeed?: number;
  #running = false;

  /** Creates the canvas view and isolated scene contexts. */
  constructor(props?: PixiCanvasProps) {
    super();
    this.view = this.ownerDocument.createElement('canvas');
    this.view.className = 'pixi-render-view';
    this.#scene = createCanvasContext(this, this.stage);
    this.context = this.#scene;
    if (props) {
      this.props = props;
    }
    for (const [event, callback] of Object.entries(domEvents)) {
      this.addEventListener(event, (event) => {
        return this.props[callback]?.(event);
      });
    }
    this.addEventListener('pixi-ready', (event) => {
      this.props.onReady?.((event as CustomEvent<WebGLRenderer>).detail);
    });
  }

  /** Keeps this canvas independent of any enclosing scene. */
  protected get parentContext() {
    return undefined;
  }
  /** Returns the renderer after it finishes initialization. */
  get renderer() {
    return this.#scene.rendering.renderer;
  }
  /** Returns the native Pixi object used by this element. */
  get element() {
    return this.stage;
  }

  /** Connects the element to its scene and starts its runtime subscriptions. */
  connectedCallback() {
    this.context = this.#scene;
    this.prepend(this.view);
    this.#running = true;
    this.#scene.texture.connect();
    this.#scene.pointer.connect();
    super.connectedCallback();
    this.#pointerSubscription = this.#scene.pointer.subscribe((position) => {
      this.props.onInteractionUpdate?.(position);
      this.emit('interaction-update', position);
    });
    if (typeof ResizeObserver !== 'undefined') {
      this.#resizeObserver = new ResizeObserver(() => {
        return this.#measureCanvas();
      });
      this.#resizeObserver.observe(this);
    }
    Ticker.shared.add(this.#tick);
  }

  /** Clears the element's subscriptions and scene resources when it is removed. */
  disconnectedCallback() {
    this.#running = false;
    Ticker.shared.remove(this.#tick);
    this.#resizeObserver?.disconnect();
    this.#pointerSubscription?.();
    this.#scene.pointer.disconnect();
    this.#scene.texture.disconnect();
    this.#scene.rendering.disconnect();
    this.#rendererOptions = '';
    this.#textureSources = '';
    this.view.remove();
    super.disconnectedCallback();
    this.context = this.#scene;
  }

  /** Registers a descendant for frame, measurement, and render callbacks. */
  registerClient(client: SceneClient) {
    this.#clients.add(client);
  }
  /** Removes a descendant from the canvas frame loop. */
  unregisterClient(client: SceneClient) {
    this.#clients.delete(client);
  }

  /**
   * Updates the rendering size and publishes changes to listeners and dependent
   * elements.
   */
  #measureCanvas() {
    const rect = this.getBoundingClientRect();
    const multiplier = this.value('retina', false) ? 2 : 1;
    const width = Math.max(
      1,
      Math.round((this.value('width') ?? rect.width) * multiplier),
    );
    const height = Math.max(
      1,
      Math.round((this.value('height') ?? rect.height) * multiplier),
    );
    if (
      width === this.#scene.rendering.width &&
      height === this.#scene.rendering.height
    ) {
      return;
    }
    this.#scene.rendering.resize(width, height);
    this.#scene.parent.measure(this.stage, width, height);
    this.props.onResize?.({ width, height });
    this.emit('resize', { width, height });
  }

  /** Applies the current declarative properties to the scene. */
  protected applyProps() {
    this.#scene.props.publish(this.effectiveProps);
    this.#updateLayout();
    this.#updateStage();
    this.#updateRenderer();
    this.#loadTextures();
    refreshPixiFilters(this);
    this.#scene.rendering.update();
  }

  /** Applies canvas size, overflow, and class changes to the DOM view. */
  #updateLayout() {
    const width = this.value('width');
    const height = this.value('height');
    this.style.setProperty(
      '--pixi-layout-canvas-width',
      width === undefined ? '100%' : width + 'px',
    );
    this.style.setProperty(
      '--pixi-layout-canvas-height',
      height === undefined ? '100%' : height + 'px',
    );
    const overflow = this.value('overflow', Overflow.All);
    this.style.setProperty(
      '--pixi-layout-overflow-x',
      overflow === Overflow.None || overflow === Overflow.Vertical
        ? 'hidden'
        : 'visible',
    );
    this.style.setProperty(
      '--pixi-layout-overflow-y',
      overflow === Overflow.None || overflow === Overflow.Horizontal
        ? 'hidden'
        : 'visible',
    );
    this.view.className = ['pixi-render-view', this.props.className]
      .filter(Boolean)
      .join(' ');
    this.#measureCanvas();
  }

  /** Synchronizes the stage filter area and configured playback speed. */
  #updateStage() {
    const area = this.props.filterArea;
    this.stage.filterArea = area
      ? new Rectangle(area.x, area.y, area.width, area.height)
      : undefined;
    const speed = this.value('speed', 1) ?? 1;
    if (speed !== this.#configuredSpeed) {
      this.#configuredSpeed = speed;
      this.#scene.speed.setSpeed(speed);
    }
  }

  /** Restarts the renderer only when its initialization options change. */
  #updateRenderer() {
    const background = this.value('background');
    const options: Partial<WebGLOptions> = {
      antialias: this.value('antialias', true),
      autoDensity: this.value('autoDensity', false),
      powerPreference: this.value('powerPreference'),
      premultipliedAlpha: this.value('premultipliedAlpha'),
      preserveDrawingBuffer: this.value('preserveDrawingBuffer'),
      resolution: this.value('resolution', 1),
    };
    // Renderer options require a restart. A background change can update the
    // existing renderer.
    const optionKey = JSON.stringify(options);
    if (this.#running && optionKey !== this.#rendererOptions) {
      this.#rendererOptions = optionKey;
      this.#scene.rendering.disconnect();
      void this.#scene.rendering
        .connect({
          ...options,
          background: background ?? 0,
          backgroundAlpha: background === undefined ? 0 : 1,
        })
        .then(() => {
          if (this.#running) {
            this.#updateBackground();
          }
        });
    }
    this.#updateBackground();
  }

  /** Loads changed texture declarations and forwards progress notifications. */
  #loadTextures() {
    const textures = this.value('textures', {}) ?? {};
    const resources = JSON.stringify(Object.entries(textures));
    if (resources !== this.#textureSources) {
      this.#textureSources = resources;
      void this.#scene.texture.load(
        textures,
        (progress) => {
          this.props.onLoadProgress?.(progress);
          this.emit('load-progress', progress);
        },
        (resources) => {
          this.props.onAllTexturesLoaded?.(resources);
          this.emit('all-textures-loaded', resources);
        },
      );
    }
  }

  /** Updates the renderer's background color and transparency. */
  #updateBackground() {
    if (!this.renderer) {
      return;
    }
    const background = this.value('background');
    this.renderer.background.color = background ?? 0;
    this.renderer.background.alpha = background === undefined ? 0 : 1;
    this.#scene.rendering.update();
  }

  /**
   * Updates scene elements, measures the resulting scene, and draws a frame
   * when needed.
   */
  #tick = (ticker: Ticker) => {
    this.sceneFrame(0);
    this.#measureCanvas();
    const speed = this.#scene.speed.speed;
    const elapsed = speed * ticker.deltaMS;
    this.#scene.animation.tick(ticker, speed);
    if (speed > 0) {
      this.props.onUpdate?.();
      this.emit('update', this.#scene.animation.state);
    }
    // Measure after state updates so collision checks use the current frame's geometry.
    for (const client of this.#clients) {
      client.sceneFrame(elapsed);
    }
    for (const client of this.#clients) {
      client.sceneMeasure?.();
    }
    for (const client of this.#clients) {
      client.sceneCollisions?.();
    }
    if (this.#scene.rendering.draw()) {
      this.props.onAfterRender?.();
      this.emit('after-render', this.#scene.rendering.state);
      for (const client of this.#clients) {
        client.sceneRendered();
      }
    }
  };
}
