import { updateProps } from './scene.js';

/** Displays frame statistics while the starfield scrolls. */
export default function AnimationContextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite>
        <pixi-texture src="./static/assets/galaxy.png"></pixi-texture>
      </pixi-tiling-sprite>
      <pixi-tiling-sprite>
        <pixi-texture src="./static/assets/slow-stars.png"></pixi-texture>
      </pixi-tiling-sprite>
      <pixi-tiling-sprite tile-scale-y="0.5">
        <pixi-texture src="./static/assets/fast-stars.png"></pixi-texture>
      </pixi-tiling-sprite>
    </pixi-canvas>
    <div class="scene-stats"></div>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const layers = canvas.querySelectorAll('pixi-tiling-sprite');
  const stats = container.querySelector('.scene-stats');
  const speeds = [0.1, 0.5, 2];

  canvas.props = { height };
  canvas.context.animation.subscribe(
    ({ frameId, fps, averageFps, minFps, maxFps }) => {
      layers.forEach((layer, index) => {
        updateProps(layer, { tileX: frameId * -speeds[index] });
      });
      stats.textContent = [
        `Current: ${fps}`,
        `Average: ${averageFps}`,
        `Min: ${minFps}`,
        `Max: ${maxFps}`,
      ].join(' - ');
    },
  );
  return container;
}
