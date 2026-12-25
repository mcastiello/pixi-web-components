import { assetBaseUrl, updateProps } from './scene.js';

/** Displays scene bounds as sprites translate and scale. */
export default function ParentContextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-sprite name="Red" texture="red" align-x="0.5" align-y="0.5">
        <pixi-container></pixi-container>
      </pixi-sprite>
      <pixi-sprite name="Yellow" texture="yellow" align-y="0.5">
        <pixi-container></pixi-container>
      </pixi-sprite>
    </pixi-canvas>
    <div data-stats="red"></div>
    <div data-stats="yellow"></div>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const red = canvas.querySelector('[texture="red"]');
  const yellow = canvas.querySelector('[texture="yellow"]');
  const redMarker = red.querySelector('pixi-container');
  const yellowMarker = yellow.querySelector('pixi-container');
  const redStats = container.querySelector('[data-stats="red"]');
  const yellowStats = container.querySelector('[data-stats="yellow"]');

  let position = 0;
  let scale = 1;
  let speed = 0.01;
  let track = 300;
  canvas.props = {
    height,
    textures: {
      red: assetBaseUrl + 'red.png',
      yellow: assetBaseUrl + 'yellow.png',
    },
    onResize({ width }) {
      track = width + 300;
    },
    /** Moves and scales the sprites before measuring their bounds. */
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
  };
  return container;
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
