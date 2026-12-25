import '@mcastiello/pixi-web-components';

/** Draws an arc through a control point. */
export default function ArcCurveExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-arc-curve
          x-from="20"
          y-from="20"
          x-to="260"
          y-to="120"
          control-x="40"
          control-y="160"
          radius="120"
        >
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-arc-curve>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
