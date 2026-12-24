import {
  assetBaseUrl,
  createSceneElement,
  updateProps,
  wrapDemo,
} from './scene.js';

/** Displays frame statistics while the starfield scrolls. */
export default function AnimationContextExample({ height = 300 } = {}) {
  const sources = ['galaxy.png', 'slow-stars.png', 'fast-stars.png'];
  const offsets = [0.1, 0.5, 2];
  const layers = sources.map((src, index) => {
    return createSceneElement(
      'pixi-tiling-sprite',
      { tileScaleY: index === 2 ? 0.5 : 1 },
      createSceneElement('pixi-texture', { src: assetBaseUrl + src }),
    );
  });
  const canvas = createSceneElement('pixi-canvas', { height }, layers);
  const stats = document.createElement('div');
  stats.className = 'scene-stats';
  canvas.context.animation.subscribe(
    ({ frameId, fps, averageFps, minFps, maxFps }) => {
      layers.forEach((layer, index) => {
        return updateProps(layer, { tileX: frameId * -offsets[index] });
      });
      stats.textContent = [
        `Current: ${fps}`,
        `Average: ${averageFps}`,
        `Min: ${minFps}`,
        `Max: ${maxFps}`,
      ].join(' - ');
    },
  );
  return wrapDemo(canvas, stats);
}
