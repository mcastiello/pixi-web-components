import { AnimatedSprite, Texture } from 'pixi.js';
import { isAnimatedSprite, isSprite } from '../../src/props/index.js';

test('exposes both guards for an animated sprite with an anchor and frame textures', () => {
  const animation = new AnimatedSprite([Texture.WHITE]);
  expect(isSprite(animation)).toBe(true);
  expect(isAnimatedSprite(animation)).toBe(true);
});
