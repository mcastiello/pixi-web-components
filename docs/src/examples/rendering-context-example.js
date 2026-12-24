import pointerDemo from './pointer-context-example.js';
import { updateProps, addToggle } from './scene.js';

/** Displays the renderer dimensions and toggles retina scaling. */
export default function RenderingContextExample({
  height = 300,
  retina = false,
} = {}) {
  const canvas = pointerDemo({ height });
  updateProps(canvas, { retina });
  const stats = document.createElement('div');
  stats.className = 'scene-stats';
  canvas.context.rendering.subscribe(({ renderId, width, height }) => {
    stats.textContent = `Rendered Frames: ${renderId} - Width: ${width} - Height: ${height}`;
  });
  const example = addToggle(canvas, 'Toggle Retina', retina, (enabled) => {
    return updateProps(canvas, { retina: enabled });
  });
  example.append(stats);
  return example;
}
