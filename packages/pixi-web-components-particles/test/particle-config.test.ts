import {
  blendMode,
  colorCurve,
  numericCurve,
  spawnShape,
} from '../src/particle-config';

test('samples across weighted polygon segments without crossing gaps between chains', () => {
  const random = jest.spyOn(Math, 'random').mockReturnValue(0.5);
  try {
    const sample = spawnShape({
      frequency: 1,
      lifetime: { min: 1, max: 1 },
      spawnType: 'polygonalChain',
      spawnPolygon: [
        [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 0 },
        ],
        [
          { x: 10, y: 5 },
          { x: 13, y: 5 },
        ],
      ],
    });

    expect(sample(0)).toEqual({ x: 11, y: 5, direction: 0 });
  } finally {
    random.mockRestore();
  }
});

test('interpolates scalar and color curves and accepts legacy blend labels', () => {
  const opacity = numericCurve({ start: 0.2, end: 1 }, 0);
  const tint = colorCurve({ start: 'ff0000', end: 'blue' });

  expect(opacity.at(0.5)).toBeCloseTo(0.6);
  expect(tint.at(0.5)).toBe(0x7f007f);
  expect(blendMode('color dodge')).toBe('color-dodge');
  expect(blendMode('unknown')).toBe('normal');
});
