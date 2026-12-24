import {
  PixiCanvas,
  PixiDisplayObject,
  PixiContainer,
  PixiSprite,
  PixiAnimatedSprite,
  PixiTilingSprite,
  PixiTexture,
  PixiCanvasTexture,
  PixiRenderTexture,
  PixiMask,
  PixiGraphics,
  PixiText,
  PixiHtmlContainer,
  shapeTags,
} from '../components/index.js';
import { filterTags } from '../filters/index.js';

export const pixiTags = {
  'pixi-canvas': PixiCanvas,
  'pixi-display-object': PixiDisplayObject,
  'pixi-container': PixiContainer,
  'pixi-sprite': PixiSprite,
  'pixi-animated-sprite': PixiAnimatedSprite,
  'pixi-tiling-sprite': PixiTilingSprite,
  'pixi-texture': PixiTexture,
  'pixi-render-texture': PixiRenderTexture,
  'pixi-canvas-texture': PixiCanvasTexture,
  'pixi-mask': PixiMask,
  'pixi-graphics': PixiGraphics,
  'pixi-text': PixiText,
  'pixi-html-container': PixiHtmlContainer,
  ...shapeTags,
  ...filterTags,
} as const;

type PixiTags = {
  [Tag in keyof typeof pixiTags]: InstanceType<(typeof pixiTags)[Tag]>;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface HTMLElementTagNameMap extends PixiTags {}
}

const layoutTags = ['pixi-canvas', 'pixi-html-container'];
const sceneTags = Object.keys(pixiTags).filter((tag) => {
  return !layoutTags.includes(tag);
});
const stylesheet = `
:where(pixi-canvas) {
  display: block;
  position: relative;
  width: var(--pixi-layout-canvas-width, 100%);
  height: var(--pixi-layout-canvas-height, 100%);
  overflow-x: var(--pixi-layout-overflow-x, visible);
  overflow-y: var(--pixi-layout-overflow-y, visible);
}
:where(pixi-canvas > .pixi-render-view) {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
:where(${sceneTags.join(', ')}) {
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
}
:where(pixi-text) {
  font-size: 26px;
  font-family: Arial, sans-serif;
  clip-path: inset(100%);
}
:where(pixi-html-container) {
  display: block;
  position: absolute;
  transform-origin: 0 0;
  pointer-events: auto;
  font-size: initial;
}
`;

/** Registers the Pixi element tags and installs the scene layout stylesheet once. */
export function initialiseTags(
  registry: CustomElementRegistry = customElements,
  target: Document = document,
): void {
  if (!target.head.querySelector('style[data-pixi-web-components]')) {
    const style = target.createElement('style');
    style.setAttribute('data-pixi-web-components', '');
    style.textContent = stylesheet;
    target.head.append(style);
  }
  for (const [name, constructor] of Object.entries(pixiTags)) {
    if (!registry.get(name)) {
      registry.define(name, constructor);
    }
  }
}

export const registerPixiElements = initialiseTags;
