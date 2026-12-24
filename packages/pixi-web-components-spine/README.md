# @mcastiello/pixi-web-components-spine

Integrate Spine 4.3 animations into a Pixi Web Components scene with the official [Spine runtime for PixiJS 8](https://esotericsoftware.com/spine-pixi).

[![NPM](https://img.shields.io/npm/v/@mcastiello/pixi-web-components-spine.svg)](https://www.npmjs.com/package/@mcastiello/pixi-web-components-spine)

## Install

```bash
npm install @mcastiello/pixi-web-components-spine
```

```bash
pnpm add @mcastiello/pixi-web-components-spine
```

## Usage

Export the skeleton and atlas from Spine 4.3 and place the atlas images beside the atlas file. Supply both asset aliases on the `<pixi-spine>` element.

```html
<pixi-canvas height="300">
  <pixi-spine id="character" resource="character" atlas="characterAtlas" animation="walk" loop></pixi-spine>
</pixi-canvas>
```

```ts
import '@mcastiello/pixi-web-components';
import '@mcastiello/pixi-web-components-spine';

const canvas = document.querySelector('pixi-canvas')!;
canvas.props = {
  textures: {
    character: '/spine/character.skel',
    characterAtlas: '/spine/character.atlas',
  },
};
```

If the resource already contains a `SkeletonData` instance, supply its alias alone or pass it as `spine.props.skeletonData`. The element checks Pixi's current asset cache while refreshing. Change `assetRevision` to reparse assets edited in place.

## Playback and rig controls

Use `animation`, `track-index`, and `loop` for one animation. Supply `tracks` for independent layers or playlists. Equivalent track entries preserve playback, and changing a track replaces its playlist.

```ts
const spine = document.querySelector('pixi-spine')!;
spine.props = {
  ...spine.props,
  defaultMix: 0.15,
  mixes: [{ from: 'walk', to: 'jump', duration: 0.1 }],
  tracks: [
    { index: 0, animation: 'walk', loop: true },
    { index: 1, animation: 'jump', queue: [{ animation: null, mixDuration: 0.2 }] },
  ],
  skins: ['armour', 'helmet'],
  onAnimationEvent: (entry, event) => console.log(entry.animation?.name, event.data.name),
};
```

Use `paused` to pause advancement, or supply `ticker` through `props` to use your own Pixi clock. Delays and mix durations are in seconds. A queued entry with `animation: null` mixes back to the setup pose. Runtime event callbacks receive native `TrackEntry` objects, which Spine can reuse after disposal.

Combine `skin` and `skins` to layer skins. Map slot names to attachment names or `null` in `attachments`, and bone names to skeleton-space coordinates in `bones`. Nest a `<pixi-spine-slot>` to attach Pixi elements to a named or indexed slot.

```html
<pixi-spine resource="character" atlas="characterAtlas" animation="walk" loop>
  <pixi-spine-slot slot="hand" follow-attachment-timeline follow-slot-color>
    <pixi-sprite texture="lantern"></pixi-sprite>
  </pixi-spine-slot>
</pixi-spine>
```

Access the native `Spine` instance through `element.spine`, `props.onReady`, the `spine-ready` event, or `getSpine(descendant)`. Configure parsing and rendering with `skeletonScale`, `allowMissingRegions`, `darkTint`, `boundsProvider`, and `debug`. Spine's Canvas renderer has limited support for slot objects, two-color tint, and blending. [Official Spine Pixi documentation](https://esotericsoftware.com/spine-pixi)

The CommonJS entry includes the [Spine Pixi](./LICENSE-spine-runtime) and [Spine Canvas](./LICENSE-spine-canvas) runtime notices.

## License

MIT © [mcastiello](https://github.com/mcastiello)
