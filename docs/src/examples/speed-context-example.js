import progressDemo from './use-animated-progress-example.js';
import { createButton, createControls, wrapDemo } from './scene.js';

/** Changes the speed of the scene animation from the demo controls. */
export default function SpeedContextExample(options) {
  const canvas = progressDemo(options);
  const speed = canvas.context.speed;
  const readout = document.createElement('span');
  readout.textContent = `Speed: ${speed.state.speed}`;
  speed.subscribe((state) => {
    readout.textContent = `Speed: ${state.speed}`;
  });
  let running = true;
  const toggle = createButton('Pause', () => {
    if (running) {
      speed.pause();
    } else {
      speed.play();
    }
    running = !running;
    toggle.textContent = running ? 'Pause' : 'Play';
  });
  return wrapDemo(
    canvas,
    createControls(
      readout,
      createButton('Slower', () => {
        return speed.decrease();
      }),
      toggle,
      createButton('Faster', () => {
        return speed.increase();
      }),
    ),
  );
}
