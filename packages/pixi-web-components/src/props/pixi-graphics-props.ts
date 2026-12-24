import {
  BlendModes,
  GenericEventType,
  GenericType,
  ImpactType,
  PropValue,
} from '../types/index.js';

export type GraphicsPropsType = {
  blendMode?: BlendModes;
  tint?: number;
};

export enum GraphicsProps {
  BlendMode = 'blendMode',
  Tint = 'tint',
}

export type GraphicsPropsMap = Map<GraphicsProps, PropValue>;

export type PixiGraphicsProps = GenericType &
  GenericEventType &
  ImpactType &
  GraphicsPropsType;
