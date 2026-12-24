import { SkeletonData, TextureAtlas } from '@esotericsoftware/spine-core';
import { Assets } from 'pixi.js';
import { readSpineData, resolveSpineAsset } from '../src/spine-assets';

test('prefers the current Pixi cache asset when an alias has been replaced', () => {
  const alias = 'spine-test-asset';
  const original = new SkeletonData();
  const replacement = new SkeletonData();

  expect(resolveSpineAsset(alias, { [alias]: original })).toBe(original);
  Assets.cache.set(alias, replacement);
  try {
    expect(resolveSpineAsset(alias, { [alias]: original })).toBe(replacement);
  } finally {
    Assets.cache.remove(alias);
  }
});

test('parses JSON skeletons at the configured scale and passes through native data', () => {
  const data = readSpineData(
    { bones: [{ name: 'root', x: 3 }] },
    new TextureAtlas(''),
    2,
    false,
  );

  expect(data?.bones[0].setupPose.x).toBe(6);
  expect(readSpineData(data, undefined, 1, false)).toBe(data);
});
