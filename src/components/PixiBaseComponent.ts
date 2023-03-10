import {
  AnimationEvents,
  MonitoredAttributes,
  PixiEvents,
  Rect,
} from "../types";
import { debounce, Animation, StyleEvent, calculatePosition } from "../utils";

export class PixiBaseComponent extends HTMLElement {
  #animation: Animation;
  #style: CSSStyleDeclaration | undefined;
  #position: Rect | undefined;
  #resizeObserver: ResizeObserver;
  readonly #notifyStyleUpdate: () => void;

  constructor() {
    super();
    this.#notifyStyleUpdate = debounce(() =>
      this.dispatchEvent(new StyleEvent(this))
    );

    this.#resizeObserver = new ResizeObserver(this.#notifyStyleUpdate);
    this.#animation = new Animation("style-animation");
    this.#animation.addEventListener(
      AnimationEvents.Frame,
      this.#notifyStyleUpdate
    );
    this.addEventListener("animationstart", () => this.#animation.play());
    this.addEventListener("animationcancel", () => this.#animation.stop());
    this.addEventListener("animationend", () => this.#animation.stop());
    this.addEventListener("transitionstart", () => this.#animation.play());
    this.addEventListener("transitioncancel", () => this.#animation.stop());
    this.addEventListener("transitionend", () => this.#animation.stop());
    this.addEventListener(
      PixiEvents.StyleUpdate,
      ({ detail: { style, position } }: StyleEvent) => {
        this.#style = style;
        this.#position = position;
      }
    );
  }

  static get observedAttributes() {
    return [MonitoredAttributes.Class, MonitoredAttributes.Style];
  }

  get styles(): CSSStyleDeclaration | undefined {
    return this.#style;
  }

  get position(): Rect | undefined {
    return this.#position;
  }

  attributeChangedCallback(...args: [MonitoredAttributes, string, string]) {
    if (PixiBaseComponent.observedAttributes.includes(args[0])) {
      this.#notifyStyleUpdate();
    }
  }

  connectedCallback() {
    this.#style = getComputedStyle(this);
    this.#position = calculatePosition(this);
    this.#resizeObserver.observe(this);
  }

  disconnectedCallback() {
    this.#style = undefined;
    this.#position = undefined;
    this.#resizeObserver.unobserve(this);
  }
}
