import '@mcastiello/pixi-web-components';

/** Draws the outline of a five-pointed star. */
export default function StarExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-star x="110" y="110" radius="100">
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-star>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
