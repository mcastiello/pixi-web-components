import { GenericEventType, GenericType, TextStyle } from '../types/index.js';
import { GraphicsPropsType } from './pixi-graphics-props.js';
import { SpritePropsType } from './pixi-sprite-props.js';

export type PixiTextProps = GenericType &
  GenericEventType &
  GraphicsPropsType &
  SpritePropsType & {
    style?: TextStyle;
    children?: string | number;
  };
