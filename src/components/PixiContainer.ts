import { PixiDisplayObject } from "./PixiDisplayObject";
import { Container, MaskData, Sprite, Texture } from "pixi.js";
import { Rect } from "../types";

export class PixiContainer extends PixiDisplayObject<Container> {
  readonly #sizeMask: MaskData;
  readonly #sizeSprite: Sprite;

  constructor() {
    super(new Container());
    this.#sizeSprite = new Sprite(Texture.WHITE);
    this.#sizeMask = new MaskData(this.#sizeSprite);
    this.#sizeMask.enabled = false;
    this.element.mask = this.#sizeMask;
  }

  protected reloadStyles(position: Rect, styles: CSSStyleDeclaration) {
    super.reloadStyles(position, styles);

    this.#sizeSprite.width = position.width;
    this.#sizeSprite.height = position.height;

    // We cannot support hiding the overflow on just one axis
    this.#sizeMask.enabled = styles.overflow !== "visible";
  }
}
