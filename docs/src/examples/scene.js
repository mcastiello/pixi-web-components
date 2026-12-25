import { initialiseTags } from '@mcastiello/pixi-web-components';

initialiseTags();

export const assetBaseUrl = './static/assets/';

export const spaceTextures = {
  galaxy: assetBaseUrl + 'galaxy.png',
  ship: assetBaseUrl + 'spaceship.png',
};

/** Applies property updates while retaining the other scene properties. */
export function updateProps(node, changed) {
  node.props = { ...node.props, ...changed };
}

/** Creates a button that runs the supplied click handler. */
export function createButton(text, onClick) {
  const node = document.createElement('button');
  node.type = 'button';
  node.textContent = text;
  node.addEventListener('click', onClick);
  return node;
}

/** Groups the controls that belong to a live example. */
export function createControls(...children) {
  const group = document.createElement('div');
  group.className = 'demo-controls';
  group.append(...children);
  return group;
}

/** Adds a checkbox that updates a scene option. */
export function addToggle(canvas, label, initial, onChange) {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = initial;
  input.addEventListener('change', () => {
    return onChange(input.checked);
  });
  const toggle = document.createElement('label');
  toggle.append(input, ' ', label);
  const wrapper = document.createElement('div');
  wrapper.append(createControls(toggle), canvas);
  return wrapper;
}

/** Groups a canvas with its accompanying HTML elements. */
export function wrapDemo(canvas, ...children) {
  const wrapper = document.createElement('div');
  wrapper.append(canvas, ...children);
  return wrapper;
}

/** Animates the ship already declared in the canvas markup. */
export function configureFlyby(canvas, height, onUpdate) {
  const ship = canvas.querySelector('pixi-sprite');
  let position = 0;
  let trackWidth = 300;

  updateProps(canvas, {
    height,
    textures: spaceTextures,
    onResize({ width }) {
      trackWidth = width + 300;
    },
    onUpdate() {
      position = (position + 1) % trackWidth;
      updateProps(ship, { x: position - 150 });
      onUpdate?.();
    },
  });
}

/** Starts the scene and adds a checkbox for the filter declared in the HTML. */
export function configureFilterDemo(canvas, filter, height, onUpdate) {
  configureFlyby(canvas, height, onUpdate);
  return addToggle(
    canvas,
    'Toggle Filter',
    filter.props.enabled !== false,
    (enabled) => {
      updateProps(filter, { enabled });
    },
  );
}
