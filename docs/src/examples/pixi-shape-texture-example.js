import '@mcastiello/pixi-web-components';

/** Fills shapes with a direct image and a shared texture. */
export default function PixiShapeTextureExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-graphics>
        <pixi-rectangle x="20" y="20" width="100" height="150">
          <pixi-line-style color="#ff0000" width="2"></pixi-line-style>
          <pixi-fill-style alpha="0.75">
            <pixi-shape-texture
              src="./static/assets/galaxy.png"
            ></pixi-shape-texture>
          </pixi-fill-style>
        </pixi-rectangle>
        <pixi-ellipse x="250" y="95" width="100" height="50">
          <pixi-line-style color="#ffff00" width="2"></pixi-line-style>
          <pixi-fill-style color="#00ffff">
            <pixi-shape-texture texture="stars" scale-x="0.5" scale-y="0.5">
            </pixi-shape-texture>
          </pixi-fill-style>
        </pixi-ellipse>
      </pixi-graphics>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  canvas.setAttribute('height', String(height));
  canvas.props = {
    textures: { stars: './static/assets/slow-stars.png' },
  };
  return canvas;
}
