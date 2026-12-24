import { SpeedContext } from '../../src/contexts/speed-context.js';
import '../../src/index.js';

test('resumes at normal speed and ignores invalid playback multipliers', () => {
  const speed = new SpeedContext(document.createElement('pixi-canvas'));
  speed.pause();
  speed.increase();
  expect(speed.speed).toBe(1);
  speed.increase();
  speed.setSpeed(Number.NaN);
  speed.setSpeed(-1);
  expect(speed.speed).toBe(2);
  speed.decrease();
  expect(speed.speed).toBe(1);
});
