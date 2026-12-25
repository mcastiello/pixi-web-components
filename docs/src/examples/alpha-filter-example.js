import { configureFilterDemo, updateProps } from './scene.js';

/** Shows how the alpha filter changes the scene. */
export default function AlphaFilterExample({
  height = 300,
  enabled = true,
} = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-alpha-filter alpha="0.5"></pixi-alpha-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-alpha-filter');
  filter.props = { enabled };

  let alpha = 0.5;
  let speed = 0.1;
  return configureFilterDemo(canvas, filter, height, () => {
    if (alpha >= 0.8 || alpha <= 0.2) {
      speed *= -1;
    }
    alpha += speed;
    updateProps(filter, { alpha });
  });
}
