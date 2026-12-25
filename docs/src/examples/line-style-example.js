import '@mcastiello/pixi-web-components';

/** Draws the outline of a star with a translucent stroke. */
export default function LineStyleExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-star x="100" y="95" radius="80">
          <pixi-line-style
            color="#ffff00"
            alpha="0.75"
            width="10"
            alignment="0.5"
            cap="round"
          ></pixi-line-style>
        </pixi-star>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
