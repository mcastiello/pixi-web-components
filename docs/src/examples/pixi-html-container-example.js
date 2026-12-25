import { Overflow } from '@mcastiello/pixi-web-components';
import { configureFlyby, updateProps } from './scene.js';

/** Positions an HTML overlay relative to a moving sprite. */
export default function PixiHtmlContainerExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5">
        <pixi-html-container>
          <div style="
            width: calc(100% - 10px);
            padding: 5px;
            background: white;
            border: 2px solid black;
            border-radius: 5px;
            margin-top: 120px;
            color: black;
            text-align: center;
          ">Spaceship #1</div>
        </pixi-html-container>
      </pixi-sprite>
    </pixi-canvas>
  `;

  const canvas = container.querySelector('pixi-canvas');
  configureFlyby(canvas, height);
  updateProps(canvas, { overflow: Overflow.None });
  return canvas;
}
