import '@mcastiello/pixi-web-components';

/** Joins points with an open path. */
export default function PathExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-path>
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
          <pixi-point x="20" y="80"></pixi-point>
          <pixi-point x="70" y="170"></pixi-point>
          <pixi-point x="120" y="20"></pixi-point>
          <pixi-point x="320" y="60"></pixi-point>
        </pixi-path>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
