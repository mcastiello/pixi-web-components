import { updateProps } from './scene.js';

/** Makes a ball reverse direction when it collides or reaches its boundary. */
function moveBall(sprite, initialDirection) {
  let direction = initialDirection;
  let x = 0;
  sprite.props = {
    onImpact() {
      direction *= -1;
    },
  };

  return () => {
    x += direction;
    if (x === -initialDirection) {
      direction *= -1;
    }
    updateProps(sprite, { x });
  };
}

/** Shows how collision notifications change the direction of moving sprites. */
export default function ImpactContextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas width="350">
      <pixi-sprite data-ball="left" align-x="0" align-y="0.5" detect-impacts>
        <pixi-render-texture width="80" height="80">
          <pixi-graphics>
            <pixi-circle radius="40" x="40" y="40">
              <pixi-fill-style color="#ff0000"></pixi-fill-style>
            </pixi-circle>
          </pixi-graphics>
        </pixi-render-texture>
      </pixi-sprite>
      <pixi-sprite data-ball="right" align-x="1" align-y="0.5" detect-impacts>
        <pixi-render-texture width="80" height="80">
          <pixi-graphics>
            <pixi-circle radius="40" x="40" y="40">
              <pixi-fill-style color="#00ff00"></pixi-fill-style>
            </pixi-circle>
          </pixi-graphics>
        </pixi-render-texture>
      </pixi-sprite>
    </pixi-canvas>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const moveLeft = moveBall(container.querySelector('[data-ball="left"]'), 1);
  const moveRight = moveBall(
    container.querySelector('[data-ball="right"]'),
    -1,
  );

  canvas.props = { height };
  canvas.context.animation.subscribe(() => {
    moveLeft();
    moveRight();
  });
  return container;
}
