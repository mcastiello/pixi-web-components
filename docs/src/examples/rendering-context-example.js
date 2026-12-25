import { configurePointerTracking } from './pointer-context-example.js';
import { updateProps } from './scene.js';

/** Displays the renderer dimensions and toggles retina scaling. */
export default function RenderingContextExample({
  height = 300,
  retina = false,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <div class="demo-controls">
      <label><input type="checkbox" /> Toggle Retina</label>
    </div>
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" anchor-x="0.5" anchor-y="0.5"></pixi-sprite>
    </pixi-canvas>
    <div class="scene-stats"></div>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const toggle = container.querySelector('input');
  const stats = container.querySelector('.scene-stats');

  configurePointerTracking(canvas, height);
  updateProps(canvas, { retina });
  toggle.checked = retina;
  toggle.addEventListener('change', () => {
    updateProps(canvas, { retina: toggle.checked });
  });

  canvas.context.rendering.subscribe(({ renderId, width, height }) => {
    stats.textContent = [
      `Rendered Frames: ${renderId}`,
      `Width: ${width}`,
      `Height: ${height}`,
    ].join(' - ');
  });
  return container;
}
