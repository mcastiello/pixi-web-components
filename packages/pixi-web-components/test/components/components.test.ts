import {
  Assets,
  Container,
  EventBoundary,
  FederatedPointerEvent,
  Texture,
  WebGLRenderer,
} from 'pixi.js';
import { Events, FontWeight } from '../../src';
import {
  PixiCanvas,
  PixiContainer,
  toPixiTextStyle,
} from '../../src/components';

beforeEach(() => {
  jest
    .spyOn(WebGLRenderer.prototype, 'init')
    .mockRejectedValue(new Error('WebGL is unavailable in jsdom'));
});

afterEach(() => {
  document.body.replaceChildren();
  jest.restoreAllMocks();
});

/** Mounts a DOM subtree under an isolated canvas for the test. */
function mountScene(...children: HTMLElement[]): PixiCanvas {
  const canvas = document.createElement('pixi-canvas');
  canvas.append(...children);
  document.body.append(canvas);
  return canvas;
}

test('resolves scene properties in precedence order', () => {
  const element = document.createElement('pixi-container');
  element.style.setProperty('--pixi-x', '10px');
  element.setAttribute('x', '20');
  element.props = { x: 30 };
  mountScene(element);

  const owner = {};
  element.setPropOverrides(owner, { x: 40 });
  expect(element.element.x).toBe(40);
  element.setPropOverrides(owner);
  expect(element.element.x).toBe(30);
  element.props = {};
  expect(element.element.x).toBe(20);
  element.removeAttribute('x');
  element.refresh();
  expect(element.element.x).toBe(10);
});

test('pixi-canvas measures retina dimensions and reports the resize', () => {
  const canvas = document.createElement('pixi-canvas');
  const onResize = jest.fn();
  canvas.props = { width: 120, height: 45, retina: true, onResize };
  document.body.append(canvas);

  expect(onResize).toHaveBeenLastCalledWith({ width: 240, height: 90 });
  expect(canvas.context?.rendering.width).toBe(240);
  expect(canvas.view.parentElement).toBe(canvas);
});

test('pixi-container groups native descendants in DOM order', () => {
  const group = document.createElement('pixi-container');
  const first = document.createElement('pixi-sprite');
  const second = document.createElement('pixi-sprite');
  group.append(first, second);
  const canvas = mountScene(group);

  expect(canvas.stage.children).toEqual([group.element]);
  expect(group.element.children).toEqual([first.element, second.element]);
});

test('pixi-display-object transfers a child to the replacement native item', () => {
  const wrapper = document.createElement('pixi-display-object');
  const child = document.createElement('pixi-container');
  const previous = new Container();
  const next = new Container();
  wrapper.item = previous;
  wrapper.append(child);
  const canvas = mountScene(wrapper);

  wrapper.item = next;
  expect(canvas.stage.children).toEqual([next]);
  expect(next.children).toEqual([child.element]);
  expect(previous.children).toHaveLength(0);
});

test('forwards native events to the latest callback and DOM listener', () => {
  const sprite = document.createElement('pixi-sprite');
  const first = jest.fn();
  const second = jest.fn();
  const listener = jest.fn();
  sprite.props = { onClick: first };
  sprite.addEventListener('pixi-click', listener);
  mountScene(sprite);

  sprite.props = { onClick: second };
  const click = new FederatedPointerEvent(new EventBoundary(sprite.element));
  click.button = 0;
  sprite.element.emit(Events.Click, click);
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledWith(click);
  expect(listener.mock.calls[0][0].detail).toBe(click);
});

test('pixi-sprite sets its native texture and clears it when the source is removed', () => {
  const sprite = document.createElement('pixi-sprite');
  mountScene(sprite);

  sprite.props = { texture: Texture.WHITE, anchorX: 0.25 };
  expect(sprite.element.texture).toBe(Texture.WHITE);
  expect(sprite.element.anchor.x).toBe(0.25);
  sprite.props = {};
  expect(sprite.element.texture).toBe(Texture.EMPTY);
});

test('pixi-animated-sprite advances according to elapsed time and frame rate', () => {
  const animated = document.createElement('pixi-animated-sprite');
  animated.element.textures = [Texture.EMPTY, Texture.WHITE];
  animated.props = { fps: 4, playing: true };
  mountScene(animated);

  animated.sceneFrame(100);
  expect(animated.element.currentFrame).toBe(0);
  animated.sceneFrame(150);
  expect(animated.element.currentFrame).toBe(1);
});

test('pixi-tiling-sprite applies different offsets and scales to each tile axis', () => {
  const tiled = document.createElement('pixi-tiling-sprite');
  tiled.props = {
    texture: Texture.WHITE,
    tileX: 0.25,
    tileY: 0.5,
    tileScaleX: 2,
    tileScaleY: 3,
  };
  mountScene(tiled);

  expect(tiled.element.tilePosition).toMatchObject({ x: 0.25, y: 0.5 });
  expect(tiled.element.tileScale).toMatchObject({ x: 2, y: 3 });
});

test('pixi-tiling-sprite fills the scene and follows canvas resizes', () => {
  const tiled = document.createElement('pixi-tiling-sprite');
  tiled.props = { texture: Texture.WHITE };
  const canvas = mountScene(tiled);

  canvas.props = { width: 500, height: 300 };
  tiled.sceneMeasure();
  expect(tiled.element).toMatchObject({ width: 500, height: 300 });
  expect(tiled.element.texture).toBe(Texture.WHITE);

  canvas.props = { width: 720, height: 180 };
  tiled.sceneMeasure();
  expect(tiled.element).toMatchObject({ width: 720, height: 180 });
});

test('pixi-tiling-sprite keeps explicit CSS and attribute sizes through parent resizes', () => {
  const tiled = document.createElement('pixi-tiling-sprite');
  tiled.props = { texture: Texture.WHITE };
  tiled.style.width = '125px';
  tiled.setAttribute('height', '60');
  const canvas = mountScene(tiled);

  canvas.props = { width: 500, height: 300 };
  tiled.sceneMeasure();
  expect(tiled.element).toMatchObject({ width: 125, height: 60 });

  tiled.style.removeProperty('width');
  tiled.removeAttribute('height');
  tiled.refresh();
  expect(tiled.element).toMatchObject({ width: 500, height: 300 });
});

test('pixi-tiling-sprite wraps offsets at the scaled texture boundaries', () => {
  const texture = Texture.WHITE;
  const tiled = document.createElement('pixi-tiling-sprite');
  tiled.props = {
    texture,
    tileX: 2 * texture.width + 0.25,
    tileY: -0.5 * texture.height - 0.25,
    tileScaleX: 2,
    tileScaleY: 0.5,
  };
  mountScene(tiled);

  expect(tiled.element.tilePosition).toMatchObject({ x: 0.25, y: -0.25 });
});

test('pixi-texture publishes the loaded asset and clears it when disconnected', async () => {
  jest
    .spyOn(Assets as { load(source: string): Promise<Texture> }, 'load')
    .mockResolvedValue(Texture.WHITE);
  const texture = document.createElement('pixi-texture');
  texture.props = { src: 'test-texture.png' };
  const loaded = new Promise((resolve) => {
    return texture.addEventListener('pixi-load', resolve, { once: true });
  });
  mountScene(texture);

  await loaded;
  expect(texture.texture).toBe(Texture.WHITE);
  texture.remove();
  expect(texture.texture).toBeUndefined();
});

test('pixi-render-texture scopes descendant display objects to its offscreen stage', () => {
  const surface = document.createElement('pixi-render-texture');
  const child = document.createElement('pixi-container');
  surface.props = { width: 42, height: 24 };
  surface.append(child);
  const canvas = mountScene(surface);

  expect(surface.stage.children).toEqual([child.element]);
  expect(canvas.stage.children).toHaveLength(0);
  expect(surface.context?.rendering.width).toBe(42);
});

test('pixi-mask attaches and detaches its mask when enabled changes', () => {
  const container = document.createElement('pixi-container');
  const mask = document.createElement('pixi-mask');
  container.append(mask);
  mountScene(container);
  expect(container.element.mask).toBe(mask.element);

  mask.props = { enabled: false };
  expect(container.element.mask).toBeUndefined();
  expect(mask.element.parent).toBeNull();
});

test('pixi-graphics gives each graphics element its own shape registry', () => {
  const first = document.createElement('pixi-graphics');
  const second = document.createElement('pixi-graphics');
  const circle = document.createElement('pixi-circle');
  circle.props = { radius: 5 };
  first.append(circle);
  mountScene(first, second);

  expect(first.context?.graphics.shapes.size).toBe(1);
  expect(second.context?.graphics.shapes.size).toBe(0);
});

test('pixi-html-container projects the measured canvas layout onto its DOM styles', () => {
  const overlay = document.createElement('pixi-html-container');
  const canvas = mountScene(overlay);
  canvas.props = { width: 220, height: 110 };
  overlay.sceneMeasure();

  expect(overlay.style.width).toBe('220px');
  expect(overlay.style.height).toBe('110px');
  expect(overlay.style.transform).toBe('matrix(1,0,0,1,0,0)');
});

test('pixi-text applies declared text and maps Pixi-specific text style options', () => {
  const text = document.createElement('pixi-text');
  text.props = { children: 'Canvas text' };
  text.style.color = 'black';
  mountScene(text);
  expect(text.element.text).toBe('Canvas text');
  expect(
    toPixiTextStyle({
      fontWeight: FontWeight.Bold,
      stroke: '#ff0000',
      strokeThickness: 2,
    }),
  ).toMatchObject({
    fontWeight: 'bold',
    stroke: { color: '#ff0000', width: 2 },
  });
});

test('the components barrel exports the constructors used by the registered scene tags', () => {
  expect(customElements.get('pixi-canvas')).toBe(PixiCanvas);
  expect(customElements.get('pixi-container')).toBe(PixiContainer);
});
