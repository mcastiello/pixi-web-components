import { PixiEvents, StyleEventData } from "../../types";
import { calculatePosition } from "../functions";

export class StyleEvent extends CustomEvent<StyleEventData> {
  constructor(element: HTMLElement) {
    super(PixiEvents.StyleUpdate, {
      detail: {
        style: getComputedStyle(element),
        position: calculatePosition(element),
      },
    });
  }
}
