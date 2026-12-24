import { PixiCanvas } from '@mcastiello/pixi-web-components';
import { createTweenAnimation } from '../src/utils/create-tween-animation';

test('uses the canvas clock and releases it when disconnected', async () => {
  const canvas = new PixiCanvas();
  const clock = canvas.context!.animation;
  const frame = { FPS: 60, deltaMS: 250 } as Parameters<typeof clock.tick>[0];
  const tween = createTweenAnimation<number>(canvas, 10, 30, 1000);

  tween.controls.play();
  clock.tick(frame, 1);
  await Promise.resolve();
  expect(tween.state).toBe(15);

  tween.disconnect();
  clock.tick(frame, 1);
  await Promise.resolve();
  expect(tween.state).toBe(15);
});
