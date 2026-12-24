import { Assets, Texture } from 'pixi.js';
import { TextureContext } from '../../src/contexts/texture-context.js';
import '../../src/index.js';

test('shares pending texture loads across connected canvases', async () => {
  const first = new TextureContext(document.createElement('pixi-canvas'));
  const second = new TextureContext(document.createElement('pixi-canvas'));
  const add = jest.spyOn(Assets, 'add').mockImplementation(() => {
    return undefined;
  });
  const load = jest
    .spyOn(Assets as { load(source: string): Promise<Texture> }, 'load')
    .mockResolvedValue(Texture.WHITE);
  const assets = { 'shared-test.png': 'fixture.png' };
  const progress = jest.fn();
  first.connect();
  second.connect();

  try {
    await Promise.all([first.load(assets, progress), second.load(assets)]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(progress).toHaveBeenCalledWith(100);
    expect(first.loadedTexture('shared-test.png')).toBe(Texture.WHITE);
    expect(second.loadedTexture('shared-test')).toBe(Texture.WHITE);
  } finally {
    first.disconnect();
    second.disconnect();
    add.mockRestore();
    load.mockRestore();
  }
});
