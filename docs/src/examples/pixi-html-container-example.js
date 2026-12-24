import { Overflow } from '@mcastiello/pixi-web-components';
import { createSceneElement, createFlyby, updateProps } from './scene.js';

/** Positions an HTML overlay relative to a moving sprite. */
export default function PixiHtmlContainerExample({ height = 300 } = {}) {
  const { canvas, ship } = createFlyby(height);
  const label = document.createElement('div');
  label.textContent = 'Spaceship #1';
  label.style.cssText = `
    width: calc(100% - 10px);
    padding: 5px;
    background: white;
    border: 2px solid black;
    border-radius: 5px;
    margin-top: 120px;
    color: black;
    text-align: center;
  `;
  ship.append(createSceneElement('pixi-html-container', {}, label));
  updateProps(canvas, { overflow: Overflow.None });
  return canvas;
}
