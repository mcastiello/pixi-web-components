import '@mcastiello/pixi-web-components';

/** Draws rectangles with square and rounded corners. */
export default function RectangleExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-rectangle x="10" y="10" width="200" height="200">
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-rectangle>
        <pixi-rectangle
          x="250"
          y="10"
          width="200"
          height="200"
          border-radius="10"
        >
          <pixi-line-style color="#00ff00" width="10"></pixi-line-style>
        </pixi-rectangle>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
