import type { Container } from 'pixi.js';
import type { PixiCanvas } from '../components/pixi-canvas.js';
import { AnimationContext } from './animation-context.js';
import { EffectContext } from './effect-context.js';
import { GraphicsContext } from './graphics-context.js';
import { ImpactContext } from './impact-context.js';
import { ParentContext } from './parent-context.js';
import { PointerContext } from './pointer-context.js';
import { PointsContext } from './points-context.js';
import { PropsContext } from './props-context.js';
import { RenderingContext } from './rendering-context.js';
import { ShapeStyleContext } from './shape-style-context.js';
import { ShapeTextureContext } from './shape-texture-context.js';
import { SpeedContext } from './speed-context.js';
import { TextureContext } from './texture-context.js';

export {
  AnimationContext,
  EffectContext,
  GraphicsContext,
  ImpactContext,
  ParentContext,
  PointerContext,
  PointsContext,
  PropsContext,
  RenderingContext,
  ShapeStyleContext,
  ShapeTextureContext,
  SpeedContext,
  TextureContext,
};
export { initialSpeedState } from './speed-context.js';
export { StoreContext } from './store-context.js';

export type PixiContext = {
  animation: AnimationContext;
  effect: EffectContext;
  graphics: GraphicsContext;
  impact: ImpactContext;
  parent: ParentContext;
  pointer: PointerContext;
  points: PointsContext;
  props: PropsContext;
  rendering: RenderingContext;
  shapeStyle: ShapeStyleContext;
  shapeTexture: ShapeTextureContext;
  speed: SpeedContext;
  texture: TextureContext;
  [extension: string]: unknown;
};

/**
 * Creates the root context instances shared by the canvas and its scene
 * descendants.
 */
export function createCanvasContext(
  canvas: PixiCanvas,
  stage: Container,
): PixiContext {
  return {
    animation: new AnimationContext(canvas),
    effect: new EffectContext(canvas),
    graphics: new GraphicsContext(canvas),
    impact: new ImpactContext(canvas),
    parent: new ParentContext(canvas, stage),
    pointer: new PointerContext(canvas),
    points: new PointsContext(canvas),
    props: new PropsContext(canvas, (owner, values) => {
      return canvas.setPropOverrides(owner, values);
    }),
    rendering: new RenderingContext(canvas, stage),
    shapeStyle: new ShapeStyleContext(canvas),
    shapeTexture: new ShapeTextureContext(canvas),
    speed: new SpeedContext(canvas),
    texture: new TextureContext(canvas),
  };
}
