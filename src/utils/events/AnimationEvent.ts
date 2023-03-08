import { AnimationEventData, AnimationEvents } from "../../types";

export class AnimationEvent extends CustomEvent<AnimationEventData> {
  constructor(type: AnimationEvents, detail: AnimationEventData) {
    super(type, { detail });
  }
}
