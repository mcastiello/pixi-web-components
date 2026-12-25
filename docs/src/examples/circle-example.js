import '@mcastiello/pixi-web-components';

/** Draws a circle with a red outline. */
export default function CircleExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-circle x="110" y="110" radius="100">
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-circle>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
