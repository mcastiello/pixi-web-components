import { BoneData, SkeletonData, Skin } from '@esotericsoftware/spine-core';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { createSpineRig } from '../src/spine-rig';

test('composes requested skins and keeps the original hooks available for cleanup', () => {
  const data = new SkeletonData();
  data.bones.push(new BoneData(0, 'root', null));
  data.skins.push(new Skin('base'), new Skin('detail'));
  const rig = new Spine({ skeletonData: data, autoUpdate: false });

  try {
    const originalHook = rig.beforeUpdateWorldTransforms;
    const beforeUpdate = jest.fn();
    const configure = createSpineRig(rig);
    const options = {
      skin: 'base',
      skins: ['detail'],
      onBeforeUpdateWorldTransforms: beforeUpdate,
    };

    expect(configure(options)).toBe(true);
    expect(rig.skeleton.skin?.name).toBe('composed');
    expect(configure(options)).toBe(false);
    rig.update(0);
    expect(beforeUpdate).toHaveBeenCalledWith(rig);

    expect(configure({ skin: 'base' })).toBe(true);
    expect(rig.beforeUpdateWorldTransforms).toBe(originalHook);
    expect(rig.skeleton.skin?.name).toBe('base');
  } finally {
    rig.destroy();
  }
});
