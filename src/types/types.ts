import { AnimationEventData } from "./events";

export type AnimationSubscription = (data: AnimationEventData) => void;
export type ClearSubscription = () => void;
