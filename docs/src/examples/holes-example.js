import '@mcastiello/pixi-web-components';

/** Cuts circular holes from a filled rectangle. */
export default function HolesExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-rectangle x="20" y="20" width="150" height="150">
          <pixi-fill-style color="#00ff00"></pixi-fill-style>
          <pixi-holes>
            <pixi-circle x="50" y="50" radius="25"></pixi-circle>
            <pixi-circle x="95" y="95" radius="25"></pixi-circle>
            <pixi-circle x="140" y="140" radius="25"></pixi-circle>
          </pixi-holes>
        </pixi-rectangle>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  return canvas;
}
