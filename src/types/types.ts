import { AnimationEventData } from "./events";
import { PowerPreference } from "./enumerators";

export type AnimationSubscription = (data: AnimationEventData) => void;
export type ClearSubscription = () => void;

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type RenderOptions = {
  antialias?: boolean;
  autoDensity?: boolean;
  clearBeforeRender?: boolean;
  powerPreference?: PowerPreference;
  premultipliedAlpha?: boolean;
  preserveDrawingBuffer?: boolean;
  resolution?: number;
};
