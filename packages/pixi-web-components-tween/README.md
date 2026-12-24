# @mcastiello/pixi-web-components-tween

Animate numeric component properties on the Pixi canvas clock with GSAP easing. [PixiTween element](https://mcastiello.github.io/pixi-web-components/#/index/components/pixitween/), [standalone tween animation](https://mcastiello.github.io/pixi-web-components/#/index/hooks/usetweenanimation/), [TweenContext](https://mcastiello.github.io/pixi-web-components/#/index/contexts/tweencontext/)

[![NPM](https://img.shields.io/npm/v/@mcastiello/pixi-web-components-tween.svg)](https://www.npmjs.com/package/@mcastiello/pixi-web-components-tween)

## Install

```bash
npm install @mcastiello/pixi-web-components-tween
```

```bash
pnpm add @mcastiello/pixi-web-components-tween
```

## Usage

```html
<pixi-canvas height="300">
  <pixi-sprite x="-50" y="-50" rotation="0">
    <pixi-tween state="loop" duration="2000" y="220" ease="BounceOut"></pixi-tween>
    <pixi-tween id="horizontal" state="loop" duration="2000" ease="Linear"></pixi-tween>
    <pixi-render-texture width="80" height="80">
      <pixi-graphics>
        <pixi-rectangle x="0" y="0" width="80" height="80" border-radius="25">
          <pixi-fill-style color="0xff0000"></pixi-fill-style>
        </pixi-rectangle>
      </pixi-graphics>
    </pixi-render-texture>
    <pixi-color-matrix-filter>
      <pixi-hue-effect rotation="0">
        <pixi-tween state="alternate" duration="5000" rotation="360"></pixi-tween>
      </pixi-hue-effect>
    </pixi-color-matrix-filter>
  </pixi-sprite>
</pixi-canvas>
```

```ts
import '@mcastiello/pixi-web-components';
import type { PixiTween } from '@mcastiello/pixi-web-components-tween';
import '@mcastiello/pixi-web-components-tween';

const canvas = document.querySelector('pixi-canvas')!;
const horizontal = document.querySelector<PixiTween>('#horizontal')!;
canvas.props = {
  onResize: ({ width }) => {
    horizontal.targets = { x: width + 100, rotation: Math.PI * 2 };
  },
};
```

Import the `PixiTween` type from `@mcastiello/pixi-web-components-tween` when querying with a selector other than the tag name. Give the parent numeric starting values, then add target values as attributes or assign `targets`. Use `duration` and `time` in milliseconds. Use `state` and `direction` for declarative playback, or call `element.controls.play()`, `loop()`, `alternate()`, `stop()`, `reverse()`, and `setTime()`. Observe lifecycle events with `animation-start`, `animation-complete`, `animation-iterate`, and `animation-invert`.

Access the observable timeline through `element.tween`. Descendant Pixi components can read it from `context.tween`. To animate a number or a set of values without an element, call `createTweenAnimation(canvas, from, to, duration, ease, easeParams, onEvent)`. Read the interpolated result through `state` or subscribe to changes. Call `disconnect()` to release the canvas clock when finished.

## License

MIT © [mcastiello](https://github.com/mcastiello)
