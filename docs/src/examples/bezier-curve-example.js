import '@mcastiello/pixi-web-components';

/** Draws a cubic Bézier curve with two control points. */
export default function BezierCurveExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-bezier-curve
          x-from="20"
          y-from="20"
          x-to="260"
          y-to="120"
          control-x="120"
          control-y="220"
          control-x2="260"
          control-y2="120"
        >
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-bezier-curve>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
