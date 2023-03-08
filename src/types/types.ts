import { AnimationEventData } from "./events";

export type AnimationSubscription = (data: AnimationEventData) => void;
export type ClearSubscription = () => void;

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
