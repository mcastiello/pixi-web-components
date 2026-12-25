import '@mcastiello/pixi-web-components';

/** Displays text with PixiJS text styling. */
export default function PixiTextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-text align-x="0.5" align-y="0.5">Hello World!</pixi-text>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  const text = canvas.querySelector('pixi-text');
  text.props = {
    style: {
      fontFamily: 'Courier New',
      fontSize: 40,
      fill: 'white',
      stroke: 'red',
      strokeThickness: 3,
    },
  };
  canvas.props = { height };
  return canvas;
}
