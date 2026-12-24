import { AnimatedSprite, Sprite, Texture } from 'pixi.js';
import { isAnimatedSprite } from '../../src/props/pixi-animated-sprite-props.js';

test('distinguishes an animated sprite with frame textures from a static sprite', () => {
  const animation = new AnimatedSprite([Texture.WHITE]);
  expect(isAnimatedSprite(animation)).toBe(true);
  expect(isAnimatedSprite(new Sprite(Texture.WHITE))).toBe(false);
});
