import { DisplayObject, Matrix } from "pixi.js";
import { PixiBaseComponent } from "./PixiBaseComponent";
import {
  ChildAddedEvent,
  ChildRemovedEvent,
  parseNumericValue,
  parsePointValue,
} from "../utils";
import { isContainer, MonitoredAttributes, PixiEvents } from "../types";

export abstract class PixiDisplayObject<
  PixiElement extends DisplayObject
> extends PixiBaseComponent {
  protected element: PixiElement;

  protected constructor(element: PixiElement) {
    super();
    this.element = element;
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
    this.addEventListener(PixiEvents.StyleUpdate, () => this.reloadStyles());
  }

  static get observedAttributes() {
    return [MonitoredAttributes.Id, ...super.observedAttributes];
  }

  protected reloadStyles() {
    const matrix = new DOMMatrix(this.styles.transform);

    matrix.translate(this.position.x, this.position.y);

    this.element.transform.setFromMatrix(
      new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)
    );
    this.element.alpha = parseNumericValue(
      this.styles.opacity,
      this.element.alpha
    );
    this.element.pivot = parsePointValue(
      this.styles.transformOrigin,
      this.element.pivot
    );
    this.element.zIndex = parseNumericValue(
      this.styles.zIndex,
      this.element.zIndex
    );
    this.element.visible =
      this.styles.visibility === "visible" && this.styles.display !== "none";
    this.element.transform.updateLocalTransform();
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
    this.reloadStyles();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.dispatchEvent(new ChildRemovedEvent(this.element));
  }
}
