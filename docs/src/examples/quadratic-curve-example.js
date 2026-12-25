import '@mcastiello/pixi-web-components';

/** Draws a quadratic curve with one control point. */
export default function QuadraticCurveExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-quadratic-curve
          x-from="20"
          y-from="20"
          x-to="260"
          y-to="120"
          control-x="120"
          control-y="220"
        >
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-quadratic-curve>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
