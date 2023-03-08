import { PixiEvents } from "../../types";

export class StyleEvent extends CustomEvent<CSSStyleDeclaration> {
  constructor(element: HTMLElement) {
    super(PixiEvents.StyleUpdate, {
      detail: getComputedStyle(element),
    });
  }
}
