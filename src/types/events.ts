import { AnimationDirection, AnimationStates } from "./enumerators";

export type AnimationEventData = {
  name: string;
  frame: number;
  direction: AnimationDirection;
  speed: number;
  iteration: number;
  state: AnimationStates;
};
