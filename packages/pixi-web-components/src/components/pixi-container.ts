import { Container } from 'pixi.js';
import type { PixiContainerProps } from '../props/index.js';
import { PixiDisplayObject } from './pixi-display-object.js';

/** Groups descendant display objects under a native Pixi container. */
export class PixiContainer extends PixiDisplayObject<
  Container,
  PixiContainerProps
> {
  /** Creates an empty native Pixi container. */
  constructor() {
    super(new Container());
  }
}
