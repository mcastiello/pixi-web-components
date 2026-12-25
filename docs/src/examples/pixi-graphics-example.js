import '@mcastiello/pixi-web-components';

/** Combines shapes, paths, fill styles, and outlines. */
export default function PixiGraphicsExample({ height = 300 } = {}) {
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
        <pixi-star x="100" y="280" radius="80">
          <pixi-line-style color="#ffffff" width="5"></pixi-line-style>
          <pixi-fill-style color="#ffff00"></pixi-fill-style>
        </pixi-star>
        <pixi-polygon>
          <pixi-line-style color="#00ff00" width="2"></pixi-line-style>
          <pixi-point x="200" y="200"></pixi-point>
          <pixi-point x="300" y="200"></pixi-point>
          <pixi-point x="250" y="350"></pixi-point>
        </pixi-polygon>
        <pixi-rectangle x="100" y="400" width="150" height="150">
          <pixi-fill-style color="#00ff00"></pixi-fill-style>
          <pixi-holes>
            <pixi-circle x="130" y="430" radius="25"></pixi-circle>
            <pixi-circle x="175" y="475" radius="25"></pixi-circle>
            <pixi-circle x="220" y="520" radius="25"></pixi-circle>
          </pixi-holes>
        </pixi-rectangle>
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
