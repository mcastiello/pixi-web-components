import { Container, Rectangle } from 'pixi.js';
import { updateDisplayProps } from '../../src/utils/properties.js';

test('preserves omitted native values and clears an explicitly undefined area', () => {
  const item = new Container({ x: 10, alpha: 0.6 });
  const hitArea = new Rectangle(0, 0, 20, 20);
  item.hitArea = hitArea;
  updateDisplayProps(item, { y: 8 });

  expect(item.position.x).toBe(10);
  expect(item.position.y).toBe(8);
  expect(item.alpha).toBe(0.6);
  expect(item.hitArea).toBe(hitArea);

  updateDisplayProps(item, { hitArea: undefined });
  expect(item.hitArea).toBeNull();
});
