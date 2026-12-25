import '@mcastiello/pixi-web-components';

/** Shares a texture between a provider and its scene descendants. */
export default function PixiTextureExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-sprite align-y="0.5" align-x="0.5">
        <pixi-texture
          name="ship"
          src="./static/assets/spaceship.png"
        ></pixi-texture>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.props = { height };
  return canvas;
}
