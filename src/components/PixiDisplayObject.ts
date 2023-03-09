import { DisplayObject, Matrix } from "pixi.js";
import { PixiBaseComponent } from "./PixiBaseComponent";
import {
  ChildAddedEvent,
  ChildRemovedEvent,
  debounce,
  parseNumericValue,
  parsePointValue,
} from "../utils";
import { isContainer, MonitoredAttributes, PixiEvents } from "../types";

export class PixiDisplayObject<
  PixiElement extends DisplayObject
> extends PixiBaseComponent {
  protected readonly element: PixiElement;

  constructor() {
    super();
    this.addEventListener(PixiEvents.ChildAdded, (event: ChildAddedEvent) => {
      if (isContainer(this.element) && this.element !== event.detail.element) {
        this.element.addChild(event.detail.element);
        event.stopImmediatePropagation();
      }
    });
    this.addEventListener(
      PixiEvents.ChildRemoved,
      (event: ChildRemovedEvent) => {
        if (
          isContainer(this.element) &&
          this.element !== event.detail.element
        ) {
          if (this.element.children.includes(event.detail.element)) {
            this.element.removeChild(event.detail.element);
          }
          event.stopImmediatePropagation();
        }
      }
    );
    this.addEventListener(
      PixiEvents.StyleUpdate,
      debounce(() => this.reloadStyles())
    );
  }

  static get observedAttributes() {
    return [MonitoredAttributes.Id, ...super.observedAttributes];
  }

  protected reloadStyles() {
    const matrix = new DOMMatrix(this.style.transform);

    matrix.translate(this.position.x, this.position.y);

    this.element.transform.setFromMatrix(
      new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)
    );
    this.element.alpha = parseNumericValue(
      this.style.opacity,
      this.element.alpha
    );
    this.element.pivot = parsePointValue(
      this.style.transformOrigin,
      this.element.pivot
    );
    this.element.zIndex = parseNumericValue(
      this.style.zIndex,
      this.element.zIndex
    );
    this.element.visible =
      this.style.visibility === "visible" && this.style.display !== "none";
  }

  attributeChangedCallback(
    name: MonitoredAttributes,
    oldValue: string,
    newValue: string
  ) {
    super.attributeChangedCallback(name, oldValue, newValue);
    switch (name) {
      case MonitoredAttributes.Id:
        this.element.name = newValue;
        break;
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this.dispatchEvent(new ChildAddedEvent(this.element));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.dispatchEvent(new ChildRemovedEvent(this.element));
  }
}
