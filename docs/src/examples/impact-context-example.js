import { createSceneElement, updateProps } from './scene.js';

/** Creates a ball that reverses direction when a collision is detected. */
function createBall(color, align, initialDirection) {
  let direction = initialDirection;
  let x = 0;
  const sprite = createSceneElement(
    'pixi-sprite',
    {
      alignX: align,
      alignY: 0.5,
      detectImpacts: true,
      onImpact: () => {
        direction *= -1;
      },
    },
    createSceneElement(
      'pixi-render-texture',
      { width: 80, height: 80 },
      createSceneElement(
        'pixi-graphics',
        {},
        createSceneElement(
          'pixi-circle',
          { radius: 40, x: 40, y: 40 },
          createSceneElement('pixi-fill-style', { color }),
        ),
      ),
    ),
  );
  return {
    sprite,
    /** Advances the ball by one step and checks the starting boundary. */
    move() {
      x += direction;
      if (x === -initialDirection) {
        direction *= -1;
      }
      updateProps(sprite, { x });
    },
  };
}

/** Shows how collision notifications change the direction of moving sprites. */
export default function ImpactContextExample({ height = 300 } = {}) {
  const left = createBall(0xff0000, 0, 1);
  const right = createBall(0x00ff00, 1, -1);
  const canvas = createSceneElement(
    'pixi-canvas',
    { width: 350, height },
    left.sprite,
    right.sprite,
  );
  canvas.context.animation.subscribe(() => {
    left.move();
    right.move();
  });
  return canvas;
}
