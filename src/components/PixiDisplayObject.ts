import { DisplayObject, Matrix } from "pixi.js";
import { PixiBaseComponent } from "./PixiBaseComponent";
import {
  ChildAddedEvent,
  ChildRemovedEvent,
  parseNumericValue,
  parsePointValue,
  StyleEvent,
} from "../utils";
import { isContainer, MonitoredAttributes, PixiEvents, Rect } from "../types";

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
    this.addEventListener(
      PixiEvents.StyleUpdate,
      ({ detail: { position, style } }: StyleEvent) =>
        this.reloadStyles(position, style)
    );
  }

  static get observedAttributes() {
    return [MonitoredAttributes.Id, ...super.observedAttributes];
  }

  protected reloadStyles(position: Rect, styles: CSSStyleDeclaration) {
    const matrix = new DOMMatrix(styles.transform);

    matrix.translate(position.x, position.y);

    this.element.transform.setFromMatrix(
      new Matrix(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)
    );
    this.element.alpha = parseNumericValue(styles.opacity, this.element.alpha);
    this.element.pivot = parsePointValue(
      styles.transformOrigin,
      this.element.pivot
    );
    this.element.zIndex = parseNumericValue(styles.zIndex, this.element.zIndex);
    this.element.visible =
      styles.visibility === "visible" && styles.display !== "none";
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
    this.reloadStyles(this.position, this.styles);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.dispatchEvent(new ChildRemovedEvent(this.element));
  }
}
