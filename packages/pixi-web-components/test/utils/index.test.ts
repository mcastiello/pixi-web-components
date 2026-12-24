import {
  changedProps,
  parseStyleProperty,
  toAttribute,
  toProperty,
} from '../../src/utils/index.js';

test('exports helpers for merging CSS and attribute values into scene properties', () => {
  const attribute = toAttribute('scaleX');
  const key = toProperty(attribute);
  const next = { [key]: parseStyleProperty('1.5') };

  expect(attribute).toBe('scale-x');
  expect(changedProps({ scaleX: 1 }, next)).toEqual({ scaleX: 1.5 });
});
