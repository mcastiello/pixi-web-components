import '@mcastiello/pixi-web-components';

/** Draws a path from points sampled while the pointer is pressed. */
export default function DrawPathExample({ height = 400 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas background="#ffffff">
      <template>
        <pixi-graphics>
          <pixi-path>
            <pixi-line-style color="#ff0000" width="3"></pixi-line-style>
          </pixi-path>
        </pixi-graphics>
      </template>
    </pixi-canvas>
    <div class="demo-controls">
      <button type="button">Clear</button>
    </div>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const template = canvas.querySelector('template');
  const clear = container.querySelector('button');
  canvas.setAttribute('height', String(height));

  let currentPath;
  canvas.context.pointer.subscribe(({ x, y, over, selected }) => {
    if (!over || !selected) {
      currentPath = undefined;
      return;
    }
    if (!currentPath) {
      const stroke = template.content.cloneNode(true);
      currentPath = stroke.querySelector('pixi-path');
      canvas.append(stroke);
    }
    const point = document.createElement('pixi-point');
    point.setAttribute('x', String(x));
    point.setAttribute('y', String(y));
    currentPath.append(point);
  });

  clear.addEventListener('click', () => {
    for (const graphic of canvas.querySelectorAll('pixi-graphics')) {
      graphic.remove();
    }
    currentPath = undefined;
  });
  return container;
}
