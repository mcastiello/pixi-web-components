import { Assets, Container, Texture, WebGLRenderer } from 'pixi.js';
import '../src';

beforeEach(() => {
  jest
    .spyOn(WebGLRenderer.prototype, 'init')
    .mockRejectedValue(new Error('WebGL is unavailable in jsdom'));
});

afterEach(() => {
  document.body.replaceChildren();
  jest.restoreAllMocks();
});

test('exposes committed, independent playback state to each canvas subscriber', async () => {
  const first = document.createElement('pixi-canvas');
  const second = document.createElement('pixi-canvas');
  const speed = first.context!.speed;
  const states: number[] = [];
  const unsubscribe = speed.subscribe((state) => {
    expect(state).toEqual({ speed: speed.speed });
    states.push(state.speed);
  });
  speed.setSpeed(2);
  await Promise.resolve();
  expect(states).toEqual([1, 2]);
  expect(second.context!.speed.speed).toBe(1);

  unsubscribe();
  speed.pause();
  await Promise.resolve();
  expect(states).toEqual([1, 2]);
});

test('updates a connected sprite when a canvas texture becomes available', async () => {
  const canvas = document.createElement('pixi-canvas');
  const sprite = document.createElement('pixi-sprite');
  jest.spyOn(Assets, 'add').mockImplementation(() => {
    return undefined;
  });
  jest
    .spyOn(Assets as { load(source: string): Promise<Texture> }, 'load')
    .mockResolvedValue(Texture.WHITE);
  sprite.props = { texture: 'test-white' };
  const assets = new Promise<void>((resolve) => {
    canvas.props = {
      textures: { 'test-white': 'white.png' },
      onAllTexturesLoaded: () => {
        return resolve();
      },
    };
  });
  canvas.append(sprite);
  document.body.append(canvas);

  expect(sprite.element.texture).toBe(Texture.EMPTY);
  await assets;
  expect(sprite.element.texture).toBe(Texture.WHITE);
});

test('preserves a native scene link that was already present when the DOM wrapper mounted', () => {
  const canvas = document.createElement('pixi-canvas');
  const wrapper = document.createElement('pixi-display-object');
  const item = new Container({ x: 25 });
  canvas.stage.addChild(item);
  wrapper.item = item;
  canvas.append(wrapper);
  document.body.append(canvas);

  expect(item.x).toBe(25);
  wrapper.remove();
  expect(item.parent).toBe(canvas.stage);
});
