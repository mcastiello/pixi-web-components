import { configureAnimatedProgress } from './use-animated-progress-example.js';

/** Changes the speed of the scene animation from the demo controls. */
export default function SpeedContextExample({ height = 300 } = {}) {
  const container = document.createElement('div');
  container.innerHTML = `
    <pixi-canvas>
      <pixi-tiling-sprite texture="galaxy"></pixi-tiling-sprite>
      <pixi-sprite texture="ship" x="-150" align-y="0.5"></pixi-sprite>
    </pixi-canvas>
    <div class="demo-controls">
      <span data-speed></span>
      <button type="button" data-action="slower">Slower</button>
      <button type="button" data-action="toggle">Pause</button>
      <button type="button" data-action="faster">Faster</button>
    </div>
  `;
  const canvas = container.querySelector('pixi-canvas');
  const readout = container.querySelector('[data-speed]');
  const slower = container.querySelector('[data-action="slower"]');
  const faster = container.querySelector('[data-action="faster"]');
  const toggle = container.querySelector('[data-action="toggle"]');

  configureAnimatedProgress(canvas, height);
  const speed = canvas.context.speed;
  speed.subscribe((state) => {
    readout.textContent = `Speed: ${state.speed}`;
  });
  slower.addEventListener('click', () => {
    speed.decrease();
  });
  faster.addEventListener('click', () => {
    speed.increase();
  });
  let running = true;
  toggle.addEventListener('click', () => {
    if (running) {
      speed.pause();
    } else {
      speed.play();
    }
    running = !running;
    toggle.textContent = running ? 'Pause' : 'Play';
  });
  return container;
}
