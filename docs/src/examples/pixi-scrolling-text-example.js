import { updateProps } from './scene.js';

/** Scrolls text across the canvas. */
export default function PixiScrollingTextExample({ height = 100 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite align-x="0.5" align-y="0.5" width="320" height="50">
        <pixi-text>Hello World!   </pixi-text>
      </pixi-tiling-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const strip = canvas.querySelector('pixi-tiling-sprite');
  const headline = strip.querySelector('pixi-text');
  let tileX = 0;
  headline.props = {
    style: {
      fontFamily: 'Courier New',
      fontSize: 44,
      fill: 'white',
      stroke: 'red',
      strokeThickness: 3,
    },
  };
  canvas.props = {
    height,
    onUpdate() {
      updateProps(strip, { tileX: --tileX });
    },
  };
  return canvas;
}
