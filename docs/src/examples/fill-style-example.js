import '@mcastiello/pixi-web-components';

/** Fills a star with a translucent yellow color. */
export default function FillStyleExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-star x="50" y="95" radius="80">
          <pixi-fill-style color="#ffff00" alpha="0.75"></pixi-fill-style>
        </pixi-star>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
