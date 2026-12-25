import '@mcastiello/pixi-web-components';

/** Draws an arc with start and end angles in radians. */
export default function ArcExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-arc
          x="110"
          y="110"
          radius="100"
          start-angle="0.7853981633974483"
          end-angle="6.283185307179586"
        >
          <pixi-line-style color="#ff0000" width="10"></pixi-line-style>
        </pixi-arc>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
