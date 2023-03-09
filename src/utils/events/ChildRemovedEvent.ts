import { ChildEventData, PixiEvents } from "../../types";
import { DisplayObject } from "pixi.js";

export class ChildRemovedEvent extends CustomEvent<ChildEventData> {
  constructor(element: DisplayObject) {
    super(PixiEvents.ChildRemoved, {
      detail: { element },
      bubbles: true,
      cancelable: true,
    });
  }
}
