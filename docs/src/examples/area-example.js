import {
  createSceneElement,
  createFlyby,
  updateProps,
  addToggle,
} from './scene.js';

/** Toggles clipping to a rectangular filter area. */
export default function AreaExample({ height = 300, enabled = true } = {}) {
  const { canvas } = createFlyby(height);
  let rotation = 0;
  const hue = createSceneElement('pixi-hue-effect', { rotation });
  const filter = createSceneElement(
    'pixi-color-matrix-filter',
    { enabled },
    hue,
  );
  const { onResize, onUpdate } = canvas.props;
  updateProps(canvas, {
    onResize: (size) => {
      onResize(size);
      updateProps(canvas, {
        filterArea: {
          x: size.width * 0.2,
          y: size.height * 0.2,
          width: size.width * 0.6,
          height: size.height * 0.6,
        },
      });
    },
    onUpdate: () => {
      onUpdate();
      rotation = (rotation + 0.5) % 360;
      updateProps(hue, { rotation });
    },
  });
  canvas.append(filter);
  return addToggle(canvas, 'Toggle Filter', enabled, (enabled) => {
    return updateProps(filter, { enabled });
  });
}
