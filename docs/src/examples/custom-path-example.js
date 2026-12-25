import '@mcastiello/pixi-web-components';

/** Continues a Bézier curve with straight path segments. */
export default function CustomPathExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-bezier-curve
          x-from="20"
          y-from="20"
          x-to="130"
          y-to="60"
          control-x="60"
          control-y="110"
          control-x2="130"
          control-y2="60"
        >
          <pixi-line-style color="#ff0000" width="5"></pixi-line-style>
        </pixi-bezier-curve>
        <pixi-path>
          <pixi-point x="130" y="60"></pixi-point>
          <pixi-point x="200" y="170"></pixi-point>
          <pixi-point x="210" y="40"></pixi-point>
          <pixi-point x="80" y="20"></pixi-point>
        </pixi-path>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
