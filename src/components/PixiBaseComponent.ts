import { AnimationEvents, MonitoredAttributes, PixiEvents } from "../types";
import { debounce, Animation, StyleEvent } from "../utils";

export class PixiBaseComponent extends HTMLElement {
  #animation: Animation;
  #style: CSSStyleDeclaration | undefined;
  readonly #notifyStyleUpdate: () => void;

  constructor() {
    super();
    this.#notifyStyleUpdate = debounce(() =>
      this.dispatchEvent(new StyleEvent(this))
    );
    this.#animation = new Animation("style-animation");
    this.#animation.addEventListener(AnimationEvents.Frame, () =>
      this.#notifyStyleUpdate()
    );
    this.addEventListener("animationstart", () => this.#animation.play());
    this.addEventListener("animationcancel", () => this.#animation.stop());
    this.addEventListener("animationend", () => this.#animation.stop());
    this.addEventListener("transitionstart", () => this.#animation.play());
    this.addEventListener("transitioncancel", () => this.#animation.stop());
    this.addEventListener("transitionend", () => this.#animation.stop());
    this.addEventListener(
      PixiEvents.StyleUpdate,
      ({ detail }: StyleEvent) => (this.#style = detail)
    );
  }
  static get observedAttributes() {
    return [MonitoredAttributes.Class, MonitoredAttributes.Style];
  }

  get style(): CSSStyleDeclaration | undefined {
    return this.#style;
  }

  attributeChangedCallback(name: MonitoredAttributes) {
    if (PixiBaseComponent.observedAttributes.includes(name)) {
      this.#notifyStyleUpdate();
    }
  }

  connectedCallback() {
    this.#style = getComputedStyle(this);
  }

  disconnectedCallback() {
    this.#style = undefined;
  }
}
