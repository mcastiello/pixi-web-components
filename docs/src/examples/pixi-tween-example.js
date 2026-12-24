import { Easing, TweenState } from '@mcastiello/pixi-web-components-tween';
import { createSceneElement } from './scene.js';

/** Animates a pair of sprites with declarative tweens. */
export default function PixiTweenExample({ height = 300 } = {}) {
  const bounce = createSceneElement('pixi-tween', {
    state: TweenState.Loop,
    duration: 2000,
    ease: Easing.BounceOut,
  });
  bounce.targets = { y: 220 };
  const travel = createSceneElement('pixi-tween', {
    state: TweenState.Loop,
    duration: 2000,
    ease: Easing.Linear,
  });
  travel.targets = { x: 600, rotation: Math.PI * 2 };
  const tint = createSceneElement('pixi-tween', {
    state: TweenState.Alternate,
    duration: 5000,
  });
  tint.targets = { rotation: 360 };

  return createSceneElement(
    'pixi-canvas',
    {
      height,
      onResize: ({ width }) => {
        travel.targets = { x: width + 100, rotation: Math.PI * 2 };
      },
    },
    createSceneElement(
      'pixi-sprite',
      { x: -50, y: -50, rotation: 0 },
      bounce,
      travel,
      createSceneElement(
        'pixi-render-texture',
        { width: 80, height: 80 },
        createSceneElement(
          'pixi-graphics',
          {},
          createSceneElement(
            'pixi-rectangle',
            { width: 80, height: 80, borderRadius: 25 },
            createSceneElement('pixi-fill-style', { color: 0xff0000 }),
          ),
        ),
      ),
      createSceneElement(
        'pixi-color-matrix-filter',
        {},
        createSceneElement('pixi-hue-effect', { rotation: 0 }, tint),
      ),
    ),
  );
}
