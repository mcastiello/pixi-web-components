import { ChildEventData, PixiEvents } from "../../types";
import { DisplayObject } from "pixi.js";

export class ChildAddedEvent extends CustomEvent<ChildEventData> {
  constructor(element: DisplayObject) {
    super(PixiEvents.ChildAdded, {
      detail: { element },
      bubbles: true,
      cancelable: true,
    });
  }
}
