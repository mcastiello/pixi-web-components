import {
  Animation,
  BoneData,
  SkeletonData,
  SlotData,
} from '@esotericsoftware/spine-core';

// Exercise the published CommonJS entry with skeleton data created by an
// external runtime consumer.
const { getSpine } =
  jest.requireActual<typeof import('../src')>('../dist/index.cjs');

/** Creates a rig with one managed slot and animation for the package test. */
function skeleton() {
  const data = new SkeletonData();
  const root = new BoneData(0, 'root', null);
  data.bones.push(root);
  data.slots.push(new SlotData(0, 'hand', root));
  data.animations.push(new Animation('walk', [], 2));
  return data;
}

test('reuses equivalent playlists and reattaches a slot when its rig is replaced', () => {
  const spine = document.createElement('pixi-spine');
  const hand = document.createElement('pixi-spine-slot');
  hand.setAttribute('slot', 'hand');
  spine.append(hand);
  spine.props = {
    skeletonData: skeleton(),
    tracks: [{ index: 0, animation: 'walk', loop: true }],
  };

  document.body.append(spine);
  try {
    const initial = spine.spine!;
    expect(getSpine(hand)).toBe(initial);
    expect(initial.getSlotObject('hand')).toBe(hand.element);
    const track = initial.state.tracks[0];
    expect(track?.animation?.name).toBe('walk');

    spine.props = {
      ...spine.props,
      tracks: [{ index: 0, animation: 'walk', loop: true }],
    };
    expect(spine.spine).toBe(initial);
    expect(initial.state.tracks[0]).toBe(track);

    spine.props = { ...spine.props, skeletonData: skeleton() };
    const replacement = spine.spine!;
    expect(initial.destroyed).toBe(true);
    expect(replacement.getSlotObject('hand')).toBe(hand.element);
    spine.remove();
    expect(replacement.destroyed).toBe(true);
    expect(hand.element.destroyed).toBe(false);
  } finally {
    spine.remove();
  }
});
