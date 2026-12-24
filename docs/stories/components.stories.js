import PixiAnimatedSpriteExample from '../src/examples/pixi-animated-sprite-example.js';
import PixiAnimatedSpriteColorsExample from '../src/examples/pixi-animated-sprite-colors-example.js';
import PixiCanvasExample from '../src/examples/pixi-canvas-example.js';
import PixiContainerExample from '../src/examples/pixi-container-example.js';
import PixiGraphicsExample from '../src/examples/pixi-graphics-example.js';
import CustomPathExample from '../src/examples/custom-path-example.js';
import PixiHtmlContainerExample from '../src/examples/pixi-html-container-example.js';
import PixiMaskExample from '../src/examples/pixi-mask-example.js';
import PixiParticlesExample from '../src/examples/pixi-particles-example.js';
import PixiRenderTextureExample from '../src/examples/pixi-render-texture-example.js';
import PixiSpineExample from '../src/examples/pixi-spine-example.js';
import PixiSpriteExample from '../src/examples/pixi-sprite-example.js';
import PixiSpriteClickExample from '../src/examples/pixi-sprite-click-example.js';
import PixiTextExample from '../src/examples/pixi-text-example.js';
import PixiScrollingTextExample from '../src/examples/pixi-scrolling-text-example.js';
import PixiAnimatedTextExample from '../src/examples/pixi-animated-text-example.js';
import PixiTextureExample from '../src/examples/pixi-texture-example.js';
import PixiTilingSpriteExample from '../src/examples/pixi-tiling-sprite-example.js';
import PixiTweenExample from '../src/examples/pixi-tween-example.js';

export default { title: 'Components' };

export const PixiAnimatedSprite = {
  render: () => PixiAnimatedSpriteExample({ height: 200 }),
};

export const PixiAnimatedSpriteColors = {
  render: () => PixiAnimatedSpriteColorsExample({ height: 200 }),
};

export const PixiCanvas = {
  render: () => PixiCanvasExample(),
};

export const PixiContainer = {
  render: () => PixiContainerExample(),
};

export const PixiGraphics = {
  render: () => PixiGraphicsExample({ height: 600 }),
};

export const CustomPath = {
  render: () => CustomPathExample({ height: 200 }),
};

export const PixiHtmlContainer = {
  render: () => PixiHtmlContainerExample({ height: 250 }),
};

export const PixiMask = {
  args: { enabled: true },
  render: (args) => PixiMaskExample({ height: 150, ...args }),
};

export const PixiParticles = {
  render: () => PixiParticlesExample(),
};

export const PixiRenderTexture = {
  render: () => PixiRenderTextureExample(),
};

export const PixiSpine = {
  render: () => PixiSpineExample(),
};

export const PixiSprite = {
  render: () => PixiSpriteExample(),
};

export const PixiClickSprite = {
  render: () => PixiSpriteClickExample(),
};

export const PixiText = {
  render: () => PixiTextExample({ height: 100 }),
};

export const PixiScrollingText = {
  render: () => PixiScrollingTextExample({ height: 100 }),
};

export const PixiAnimatedText = {
  render: () => PixiAnimatedTextExample({ height: 100 }),
};

export const PixiTexture = {
  render: () => PixiTextureExample({ height: 150 }),
};

export const PixiTilingSprite = {
  render: () => PixiTilingSpriteExample(),
};

export const PixiTween = {
  render: () => PixiTweenExample(),
};
