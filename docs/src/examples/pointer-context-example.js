import { spaceTextures, updateProps } from './scene.js';

/** Moves the ship with the pointer and centers it when the pointer leaves. */
export function configurePointerTracking(canvas, height) {
  const ship = canvas.querySelector('pixi-sprite');
  canvas.props = { height, textures: spaceTextures };
  canvas.context.pointer.subscribe(({ x, y, over }) => {
    updateProps(ship, {
      x: over ? x : 0,
      y: over ? y : 0,
      alignX: over ? undefined : 0.5,
      alignY: over ? undefined : 0.5,
    });
  });
}

/** Displays canvas-relative pointer coordinates. */
export default function PointerContextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" anchor-x="0.5" anchor-y="0.5"></pixi-sprite>
    </pixi-canvas>
  `;
  configurePointerTracking(container.querySelector('pixi-canvas'), height);
  return container;
}
