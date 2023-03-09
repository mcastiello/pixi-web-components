import { AnimationDirection, AnimationStates } from "./enumerators";
import { Rect } from "./types";
import { DisplayObject } from "pixi.js";

export type AnimationEventData = {
  name: string;
  frame: number;
  direction: AnimationDirection;
  speed: number;
  iteration: number;
  state: AnimationStates;
};

export type StyleEventData = {
  style: CSSStyleDeclaration;
  position: Rect;
};

export type ChildEventData = {
  element: DisplayObject;
};
