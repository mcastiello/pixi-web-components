import { Container, Sprite, Texture } from 'pixi.js';
import { isSprite } from '../../src/props/pixi-sprite-props.js';

test('identifies a native sprite and excludes a plain container', () => {
  expect(isSprite(new Sprite(Texture.WHITE))).toBe(true);
  expect(isSprite(new Container())).toBe(false);
});
