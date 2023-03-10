import { PixiElements } from "./enumerators";
import { PixiCanvas, PixiContainer } from "../components";

export const ComponentMap = {
  [PixiElements.Canvas]: PixiCanvas,
  [PixiElements.Container]: PixiContainer,
} as const;
