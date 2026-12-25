import '@mcastiello/pixi-web-components';

/** Closes a triangle defined by three points. */
export default function PolygonExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-polygon>
          <pixi-line-style color="#00ff00" width="2"></pixi-line-style>
          <pixi-point x="20" y="20"></pixi-point>
          <pixi-point x="120" y="20"></pixi-point>
          <pixi-point x="70" y="170"></pixi-point>
        </pixi-polygon>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
