import '@mcastiello/pixi-web-components';

/** Draws an ellipse with a red outline. */
export default function EllipseExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-ellipse x="210" y="110" width="200" height="100">
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-ellipse>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
