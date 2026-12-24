import {
  assetBaseUrl,
  createSceneElement,
  updateProps,
  wrapDemo,
} from './scene.js';

/** Displays scene bounds as sprites translate and scale. */
export default function ParentContextExample({ height = 300 } = {}) {
  const red = createSceneElement('pixi-sprite', {
    name: 'Red',
    texture: 'red',
    alignX: 0.5,
    alignY: 0.5,
  });
  const yellow = createSceneElement('pixi-sprite', {
    name: 'Yellow',
    texture: 'yellow',
    alignY: 0.5,
  });
  const redMarker = createSceneElement('pixi-container');
  const yellowMarker = createSceneElement('pixi-container');
  red.append(redMarker);
  yellow.append(yellowMarker);
  const redStats = document.createElement('div');
  const yellowStats = document.createElement('div');

  let position = 0;
  let scale = 1;
  let speed = 0.01;
  let track = 300;
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: {
        red: assetBaseUrl + 'red.png',
        yellow: assetBaseUrl + 'yellow.png',
      },
      onResize: ({ width }) => {
        track = width + 300;
      },
      /** Moves the yellow sprite and scales the red sprite for the next measurement. */
      onUpdate() {
        position = (position + 1) % track;
        if (scale >= 2 || scale <= 0.99) {
          speed *= -1;
        }
        scale += speed;
        updateProps(red, { scaleX: scale, scaleY: scale });
        updateProps(yellow, { x: position - 150 });
      },
      /** Refreshes the measurements after the scene has rendered. */
      onAfterRender() {
        showParent(
          redMarker.context?.parent.state ?? red.context.parent.state,
          redStats,
          'Red',
        );
        showParent(
          yellowMarker.context?.parent.state ?? yellow.context.parent.state,
          yellowStats,
          'Yellow',
        );
      },
    },
    red,
    yellow,
  );
  return wrapDemo(canvas, redStats, yellowStats);
}

/** Formats the parent scene bounds for the example readout. */
function showParent({ x, y, width, height, left, top }, stats, name) {
  const position = `${Math.round(x)}, ${Math.round(y)}`;
  const size = `${Math.round(width)}, ${Math.round(height)}`;
  const adjustment = `${Math.round(left)}, ${Math.round(top)}`;
  stats.textContent = [
    `Name: ${name}`,
    `Position: ${position}`,
    `Size: ${size}`,
    `Adjust: ${adjustment}`,
  ].join(' - ');
}
