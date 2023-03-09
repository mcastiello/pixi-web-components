import { Container, DisplayObject } from "pixi.js";

export const isContainer = (element: DisplayObject): element is Container =>
  Array.isArray(element.children);
