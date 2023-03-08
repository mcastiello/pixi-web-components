export enum MonitoredAttributes {
  Class = "class",
  Style = "style",
}

export enum PixiEvents {
  StyleUpdate = "pixi-style-update",
}

export enum AnimationEvents {
  Start = "animation-started",
  Loop = "animation-loop",
  Stop = "animation-stopped",
  Frame = "animation-frame",
}

export enum AnimationStates {
  Playing = "animation-playing",
  Stopped = "animation-stopped",
  Paused = "animation-paused",
}

export enum AnimationLoop {
  Linear = "animation-linear",
  Alternate = "animation-alternate",
}

export enum AnimationDirection {
  Forward = 1,
  Backward = -1,
}
