# @mcastiello/pixi-web-components-particles

Render particle effects inside Pixi Web Components with PixiJS 8's native `ParticleContainer`. Existing emitter configurations still work. Supply the names of canvas textures in the `textures` attribute. [Particle effects documentation](https://mcastiello.github.io/pixi-web-components/#/index/components/pixiparticles/)

[![NPM](https://img.shields.io/npm/v/@mcastiello/pixi-web-components-particles.svg)](https://www.npmjs.com/package/@mcastiello/pixi-web-components-particles)

## Install

```bash
npm install @mcastiello/pixi-web-components-particles
```

```bash
pnpm add @mcastiello/pixi-web-components-particles
```

## Usage

```html
<pixi-canvas height="300">
  <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
  <pixi-sprite texture="spaceship" x="100" align-y="0.5">
    <pixi-particles textures="particle fire"></pixi-particles>
  </pixi-sprite>
</pixi-canvas>
```

```ts
import '@mcastiello/pixi-web-components';
import '@mcastiello/pixi-web-components-particles';
import ThrusterConfig from './thruster.json';

const canvas = document.querySelector('pixi-canvas')!;
const galaxy = document.querySelector('pixi-tiling-sprite')!;
const thruster = document.querySelector('pixi-particles')!;
let galaxyPosition = 0;

canvas.props = {
  textures: {
    galaxy: './static/assets/galaxy.png',
    stars: './static/assets/slow-stars.png',
    sheet: './static/assets/spritesheet.json',
  },
  onUpdate: () => { galaxy.props = { ...galaxy.props, tileX: --galaxyPosition }; },
};
thruster.config = ThrusterConfig;
```

Set `emit="false"` to stop new particles while existing particles finish their lifetimes. The canvas clock advances emitters by default. Set `config.autoUpdate` to advance from Pixi's shared ticker instead.

## License

MIT © [mcastiello](https://github.com/mcastiello)
