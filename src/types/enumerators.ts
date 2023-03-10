export enum MonitoredAttributes {
  Id = "id",
  Class = "class",
  Style = "style",
  Antialias = "antialias",
  AutoDensity = "auto-density",
  ClearBeforeRender = "clear-before-render",
  PowerPreference = "power-preference",
  PremultipliedAlpha = "premultiplied-alpha",
  PreserveDrawingBuffer = "preserve-drawing-buffer",
  Resolution = "resolution",
}

export enum PixiEvents {
  StyleUpdate = "pixi-style-update",
  ChildAdded = "pixi-child-added",
  ChildRemoved = "pixi-child-removed",
}

export enum PixiElements {
  Canvas = "pixi-canvas",
  Container = "pixi-container",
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

export enum PowerPreference {
  Default = "default",
  HighPerformance = "high-performance",
  LowPower = "low-power",
}
