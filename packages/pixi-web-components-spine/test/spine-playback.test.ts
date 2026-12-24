import {
  Animation,
  BoneData,
  SkeletonData,
} from '@esotericsoftware/spine-core';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { createSpinePlayback } from '../src/spine-playback';

test('updates managed tracks and leaves native tracks intact', () => {
  const data = new SkeletonData();
  data.bones.push(new BoneData(0, 'root', null));
  const idle = new Animation('idle', [], 1);
  data.animations.push(idle, new Animation('walk', [], 1));
  const rig = new Spine({ skeletonData: data, autoUpdate: false });

  try {
    const originalMixes = rig.state.data;
    const nativeTrack = rig.state.setAnimation(3, idle, true);
    const configure = createSpinePlayback(rig);

    const tracks = [
      { index: 0, animation: 'walk', queue: [{ animation: 'idle' }] },
    ];
    expect(configure(tracks, 0.25)).toBe(true);
    expect(rig.state.tracks[0]?.animation?.name).toBe('walk');
    expect(rig.state.tracks[0]?.next?.animation?.name).toBe('idle');
    expect(rig.state.data.defaultMix).toBe(0.25);
    expect(configure(tracks, 0.25)).toBe(false);

    expect(configure([])).toBe(true);
    expect(rig.state.tracks[0]).toBeNull();
    expect(rig.state.tracks[3]).toBe(nativeTrack);
    expect(rig.state.data).toBe(originalMixes);
  } finally {
    rig.destroy();
  }
});
