import { initialiseTags } from '@mcastiello/pixi-web-components';

initialiseTags();

export const assetBaseUrl = './static/assets/';

export const spaceTextures = {
  galaxy: assetBaseUrl + 'galaxy.png',
  ship: assetBaseUrl + 'spaceship.png',
};

/** Creates a Pixi element, sets its properties, and appends its children. */
export function createSceneElement(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  node.props = props;
  node.append(...children.flat());
  return node;
}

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

/** Creates a scene with a ship crossing a starfield. */
export function createFlyby(height) {
  const galaxy = createSceneElement('pixi-tiling-sprite', {
    texture: 'galaxy',
  });
  const ship = createSceneElement('pixi-sprite', {
    texture: 'ship',
    x: -150,
    alignY: 0.5,
  });
  let position = 0;
  let trackWidth = 300;
  const canvas = createSceneElement(
    'pixi-canvas',
    {
      height,
      textures: spaceTextures,
      onResize: ({ width }) => {
        trackWidth = width + 300;
      },
      onUpdate: () => {
        position = (position + 1) % trackWidth;
        updateProps(ship, { x: position - 150 });
      },
    },
    galaxy,
    ship,
  );
  return { canvas, ship, galaxy };
}

/** Attaches a filter and adds a checkbox to enable or disable it. */
export function createFilterDemo(
  height,
  filter,
  { onShip = false, tick } = {},
) {
  const { canvas, ship } = createFlyby(height);
  (onShip ? ship : canvas).append(filter);
  if (tick) {
    const updateScene = canvas.props.onUpdate;
    // Run the filter animation alongside the existing scene update.
    updateProps(canvas, {
      onUpdate: () => {
        updateScene();
        tick();
      },
    });
  }
  return addToggle(
    canvas,
    'Toggle Filter',
    filter.props.enabled !== false,
    (enabled) => {
      return updateProps(filter, { enabled });
    },
  );
}
