import { PixiDisplayObject } from "./PixiDisplayObject";
import { Container } from "pixi.js";

export class PixiContainer extends PixiDisplayObject<Container> {
  constructor() {
    super(new Container());
  }
}
