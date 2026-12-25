import { addToggle, configureFlyby, updateProps } from './scene.js';

/** Toggles clipping to a rectangular filter area. */
export default function AreaExample({ height = 300, enabled = true } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
      <pixi-color-matrix-filter>
        <pixi-hue-effect rotation="0"></pixi-hue-effect>
      </pixi-color-matrix-filter>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const filter = canvas.querySelector('pixi-color-matrix-filter');
  const hue = filter.querySelector('pixi-hue-effect');
  filter.props = { enabled };
  let rotation = 0;
  configureFlyby(canvas, height, () => {
    rotation = (rotation + 0.5) % 360;
    updateProps(hue, { rotation });
  });
  const { onResize } = canvas.props;
  updateProps(canvas, {
    onResize: ({ width, height }) => {
      onResize({ width, height });
      updateProps(canvas, {
        filterArea: {
          x: width * 0.2,
          y: height * 0.2,
          width: width * 0.6,
          height: height * 0.6,
        },
      });
    },
  });
  return addToggle(canvas, 'Toggle Filter', enabled, (enabled) => {
    return updateProps(filter, { enabled });
  });
}
