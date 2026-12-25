import '@mcastiello/pixi-web-components';
import '@mcastiello/pixi-web-components-tween';

/** Animates a rendered shape and its hue with declarative tweens. */
export default function PixiTweenExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-sprite x="-50" y="-50" rotation="0">
        <pixi-tween
          state="loop"
          duration="2000"
          ease="BounceOut"
          y="220"
        ></pixi-tween>
        <pixi-tween
          class="travel"
          state="loop"
          duration="2000"
          ease="Linear"
          x="600"
        ></pixi-tween>
        <pixi-render-texture width="80" height="80">
          <pixi-graphics>
            <pixi-rectangle width="80" height="80" border-radius="25">
              <pixi-fill-style color="#ff0000"></pixi-fill-style>
            </pixi-rectangle>
          </pixi-graphics>
        </pixi-render-texture>
        <pixi-color-matrix-filter>
          <pixi-hue-effect rotation="0">
            <pixi-tween
              state="alternate"
              duration="5000"
              rotation="360"
            ></pixi-tween>
          </pixi-hue-effect>
        </pixi-color-matrix-filter>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const travel = canvas.querySelector('.travel');
  travel.targets = { rotation: Math.PI * 2 };
  canvas.props = {
    height,
    onResize: ({ width }) => {
      travel.targets = { x: width + 100, rotation: Math.PI * 2 };
    },
  };
  return canvas;
}
