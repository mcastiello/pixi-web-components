import { gsap } from 'gsap';
import { Easing } from '../src/types';
import { resolveEasing } from '../src/utils/easing';

test('resolves case-insensitive names and fills missing or invalid parameters with defaults', () => {
  const overshoot = gsap.parseEase('back.in(2.5)');
  const fallback = gsap.parseEase('elastic.out(1,0.3)');

  expect(resolveEasing('BACKIN', '2.5')(0.3)).toBeCloseTo(overshoot(0.3));
  expect(resolveEasing(Easing.ElasticOut, ' , invalid')(0.3)).toBeCloseTo(fallback(0.3));
  expect(resolveEasing('unknown')(0.3)).toBe(0.3);
});
