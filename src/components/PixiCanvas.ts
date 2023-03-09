import { Container, Renderer, settings } from "pixi.js";
import {
  MonitoredAttributes,
  PixiEvents,
  PowerPreference,
  RenderOptions,
} from "../types";
import {
  Animation,
  calculatePosition,
  ChildAddedEvent,
  ChildRemovedEvent,
  debounce,
  parseBooleanValue,
  parseEnumeratedValue,
  parseNumericValue,
} from "../utils";

export class PixiCanvas extends HTMLCanvasElement {
  #renderer: Renderer | undefined;
  #stage: Container;
  #animation: Animation;

  // Configuration
  #antialias: boolean;
  #autoDensity: boolean;
  #clearBeforeRender: boolean;
  #powerPreference: PowerPreference;
  #premultipliedAlpha: boolean;
  #preserveDrawingBuffer: boolean;
  #resolution: number;

  constructor(config: RenderOptions = {}) {
    super();
    const {
      antialias = false,
      autoDensity = false,
      clearBeforeRender = true,
      powerPreference = PowerPreference.LowPower,
      premultipliedAlpha = true,
      preserveDrawingBuffer = false,
      resolution = settings.RESOLUTION,
    } = config;

    this.#antialias = antialias;
    this.#autoDensity = autoDensity;
    this.#clearBeforeRender = clearBeforeRender;
    this.#powerPreference = powerPreference;
    this.#premultipliedAlpha = premultipliedAlpha;
    this.#preserveDrawingBuffer = preserveDrawingBuffer;
    this.#resolution = resolution;

    this.#stage = new Container();
    this.#animation = new Animation("renderer");

    this.style.overflow = "hidden";

    this.addEventListener(PixiEvents.ChildAdded, (event: ChildAddedEvent) => {
      this.#stage.addChild(event.detail.element);
      event.stopImmediatePropagation();
    });
    this.addEventListener(
      PixiEvents.ChildRemoved,
      (event: ChildRemovedEvent) => {
        if (this.#stage.children.includes(event.detail.element)) {
          this.#stage.removeChild(event.detail.element);
        }
        event.stopImmediatePropagation();
      }
    );
  }

  static get observedAttributes() {
    return [
      MonitoredAttributes.Class,
      MonitoredAttributes.Style,
      MonitoredAttributes.Antialias,
      MonitoredAttributes.AutoDensity,
      MonitoredAttributes.ClearBeforeRender,
      MonitoredAttributes.PowerPreference,
      MonitoredAttributes.PremultipliedAlpha,
      MonitoredAttributes.PreserveDrawingBuffer,
      MonitoredAttributes.Resolution,
    ];
  }

  attributeChangedCallback(
    name: MonitoredAttributes,
    oldValue: string,
    newValue: string
  ) {
    if ([MonitoredAttributes.Class, MonitoredAttributes.Style].includes(name)) {
      const { width, height } = calculatePosition(this);
      if (this.#renderer.width !== width || this.#renderer.height !== height) {
        this.#renderer.resize(width, height);
      }
    } else {
      switch (name) {
        case MonitoredAttributes.Antialias:
          this.#antialias = parseBooleanValue(newValue, this.#antialias);
          break;
        case MonitoredAttributes.AutoDensity:
          this.#autoDensity = parseBooleanValue(newValue, this.#autoDensity);
          break;
        case MonitoredAttributes.ClearBeforeRender:
          this.#clearBeforeRender = parseBooleanValue(
            newValue,
            this.#clearBeforeRender
          );
          break;
        case MonitoredAttributes.PowerPreference:
          this.#powerPreference = parseEnumeratedValue(
            newValue,
            Object.values(PowerPreference),
            this.#powerPreference
          );
          break;
        case MonitoredAttributes.PremultipliedAlpha:
          this.#premultipliedAlpha = parseBooleanValue(
            newValue,
            this.#premultipliedAlpha
          );
          break;
        case MonitoredAttributes.PreserveDrawingBuffer:
          this.#preserveDrawingBuffer = parseBooleanValue(
            newValue,
            this.#preserveDrawingBuffer
          );
          break;
        case MonitoredAttributes.Resolution:
          this.#resolution = parseNumericValue(newValue, this.#resolution);
          break;
      }
      this.#reloadRenderer();
    }
  }

  #destroyRenderer() {
    this.#animation.reset();
    this.#renderer?.destroy();
    this.#renderer = undefined;
  }

  #reloadRenderer() {
    this.#destroyRenderer();
    this.#createRenderer();
  }

  #createRenderer = debounce(() => {
    const { width, height } = calculatePosition(this);
    this.#renderer = new Renderer({
      antialias: this.#antialias,
      autoDensity: this.#autoDensity,
      clearBeforeRender: this.#clearBeforeRender,
      powerPreference: this.#powerPreference,
      premultipliedAlpha: this.#premultipliedAlpha,
      preserveDrawingBuffer: this.#preserveDrawingBuffer,
      resolution: this.#resolution,
      view: this,
      width,
      height,
    });

    this.#animation.subscribe(() => {
      this.#renderer.render(this.#stage);
    });
    this.#animation.play();
  });

  connectedCallback() {
    this.#createRenderer();
  }

  disconnectedCallback() {
    this.#destroyRenderer();
  }
}
