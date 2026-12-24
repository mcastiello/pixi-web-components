![Pixi Web Components](../../docs/public/static/assets/pixi-web-components.png)

# @mcastiello/pixi-web-components

Use custom elements to compose a PixiJS scene. The canvas manages the renderer, animation loop, asset loading, and resizing. Scene elements expose their native Pixi objects and support ordinary DOM APIs including classes, CSS, and event listeners.

## Install

The library uses PixiJS 8 as a peer dependency so the scene and your application share their PixiJS installation.

```sh
npm install pixi.js@8 @mcastiello/pixi-web-components
```

```sh
pnpm add pixi.js@8 @mcastiello/pixi-web-components
```

## Usage

```html
<pixi-canvas id="space" width="640" height="300">
  <pixi-tiling-sprite id="galaxy" texture="galaxy"></pixi-tiling-sprite>
  <pixi-tiling-sprite id="stars" texture="stars"></pixi-tiling-sprite>
  <pixi-sprite id="ship" texture="ship" x="30" y="150" anchor-y="0.5"></pixi-sprite>
</pixi-canvas>
```

```ts
import { initialiseTags } from '@mcastiello/pixi-web-components';

initialiseTags();

const canvas = document.querySelector('pixi-canvas')!;
const galaxy = canvas.querySelector('pixi-tiling-sprite#galaxy')!;
const stars = canvas.querySelector('pixi-tiling-sprite#stars')!;
const ship = canvas.querySelector('pixi-sprite')!;

let galaxyX = 0;
let starsX = 0;
let shipY = 150;
let direction = 1;

canvas.props = {
  textures: {
    galaxy: './static/assets/galaxy.png',
    stars: './static/assets/slow-stars.png',
    ship: './static/assets/spaceship.png',
  },
  onUpdate: () => {
    galaxyX -= 0.1;
    starsX -= 0.5;
    shipY += 0.5 * direction;
    if (shipY <= 60 || shipY >= 240) direction *= -1;

    galaxy.setAttribute('tile-x', String(galaxyX));
    stars.setAttribute('tile-x', String(starsX));
    ship.setAttribute('y', String(shipY));
  },
};
```

Use kebab-case attributes for primitive options and assign `.props` for objects, callbacks, and native Pixi values. Supported CSS properties and `--pixi-*` custom properties can update the scene through the cascade.

```css
#ship.dimmed {
  --pixi-alpha: 0.4;
}
```

## Contexts

The canvas supplies scene contexts to descendants through `@mcastiello/html-context`. Each context exposes its current `.state`, a `.subscribe(listener)` method that returns an unsubscribe function, and helpers for actions that use that context. The store is backed by `@mcastiello/simple-store`.

```ts
const unsubscribe = canvas.context?.animation.animatedProgress(1500, (progress) => {
  ship.setAttribute('x', String(30 + progress * 200));
});

// Call unsubscribe?.() when the animation is no longer needed.
```

Context-independent helpers are exported from the package alongside the elements and contexts.

## Native Pixi objects

Set `item` in the `.props` of a `<pixi-display-object>` to attach an existing container or sprite. The wrapper applies the options you supply and removes its scene attachment when disconnected. Set `destroyOnUnmount` to let the wrapper also destroy the item it attached.

## Add-ons

- [Particles](../pixi-web-components-particles/README.md)
- [Spine](../pixi-web-components-spine/README.md)
- [Tween](../pixi-web-components-tween/README.md)

For the API reference and live scenes, see the [online documentation](https://mcastiello.github.io/pixi-web-components/).

## License

MIT © [mcastiello](https://github.com/mcastiello)
