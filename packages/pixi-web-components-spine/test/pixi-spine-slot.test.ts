import { BoneData, SkeletonData, SlotData } from '@esotericsoftware/spine-core';
import '../src';

test('moves the native slot object when its configured slot changes', () => {
  const data = new SkeletonData();
  const root = new BoneData(0, 'root', null);
  data.bones.push(root);
  data.slots.push(new SlotData(0, 'hand', root), new SlotData(1, 'hat', root));
  const spine = document.createElement('pixi-spine');
  const slot = document.createElement('pixi-spine-slot');
  spine.props = { skeletonData: data };
  slot.props = { slot: 0 };
  spine.append(slot);
  document.body.append(spine);

  try {
    const rig = spine.spine!;
    expect(rig.getSlotObject('hand')).toBe(slot.element);

    slot.props = { slot: 'hat' };
    expect(rig.getSlotObject('hand')).toBeUndefined();
    expect(rig.getSlotObject('hat')).toBe(slot.element);

    slot.remove();
    expect(rig.getSlotObject('hat')).toBeUndefined();
  } finally {
    spine.remove();
  }
});
